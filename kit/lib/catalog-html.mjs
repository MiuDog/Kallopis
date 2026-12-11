// 產生離線單頁 catalog：內嵌 token CSS 與所有元件 CSS，不發出任何外部請求；附列印樣式（ST-06／ST-07）。
import { escapeHtml } from './contract.mjs';
import { cssVarName } from './package.mjs';

export const CATEGORY_LABELS = {
	foundation: '基礎', actions: '動作', inputs: '輸入', navigation: '導覽',
	layout: '版面', feedback: '回饋', overlay: '浮層', data: '資料',
};

// contracts：元件規格陣列；tokensCss：目前主題的 :root 變數；kitCss：所有元件 CSS
export function buildCatalogHtml({ title = 'Kallopis Catalog', themeName = '', tokensCss, kitCss, contracts }) {
	const groups = Object.keys(CATEGORY_LABELS).map((category) => ({ category, items: contracts.filter((c) => c.category === category) })).filter((g) => g.items.length);
	const nav = groups.map((g) => `<li><span class="klp-text klp-text--caption klp-text--muted">${CATEGORY_LABELS[g.category]}</span><ul>${g.items.map((c) => `<li><a class="klp-link" href="#${c.id}">${escapeHtml(c.title)}</a></li>`).join('')}</ul></li>`).join('');
	const sections = groups.flatMap((g) => g.items).map(renderSection).join('\n');
	return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
${tokensCss}
${kitCss}
${CATALOG_CSS}
</style>
</head>
<body class="klp-theme catalog">
<nav class="catalog-nav" aria-label="元件">
<p class="klp-text klp-text--h4">${escapeHtml(title)}</p>
${themeName ? `<p class="klp-text klp-text--caption klp-text--muted">主題：${escapeHtml(themeName)}</p>` : ''}
<ul>${nav}</ul>
</nav>
<main class="catalog-main">
${sections}
</main>
</body>
</html>
`;
}

function renderSection(contract) {
	const list = (items) => items.length ? `<ul>${items.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>` : '<p class="klp-text klp-text--caption klp-text--muted">無</p>';
	const snippet = (item) => `<figure class="catalog-snippet"><figcaption class="klp-text klp-text--caption klp-text--muted">${escapeHtml(item.title)}${item.note ? `｜${escapeHtml(item.note)}` : ''}</figcaption><div class="catalog-preview">${item.html}</div></figure>`;
	const params = contract.params.length
		? `<table class="klp-table"><thead><tr><th scope="col">參數</th><th scope="col">CSS 變數</th></tr></thead><tbody>${contract.params.map((p) => `<tr><td>${escapeHtml(p)}</td><td><code class="klp-text klp-text--code">${cssVarName(p)}</code></td></tr>`).join('')}</tbody></table>`
		: '<p class="klp-text klp-text--caption klp-text--muted">無專屬參數，只使用公開 token。</p>';
	return `<section class="catalog-section" id="${contract.id}" aria-labelledby="${contract.id}-title">
<header class="catalog-header"><h2 id="${contract.id}-title" class="klp-text klp-text--h3">${escapeHtml(contract.title)} <span class="klp-text klp-text--label klp-text--muted">${escapeHtml(contract.name)}</span></h2><p class="klp-text klp-text--body">${escapeHtml(contract.purpose)}</p><p class="klp-text klp-text--caption klp-text--muted">${escapeHtml(contract.semantics)}</p></header>
<div class="catalog-snippets">${[...contract.examples, ...contract.states].map(snippet).join('')}</div>
<div class="catalog-meta">
<div><h3 class="klp-text klp-text--h4">何時使用</h3>${list(contract.whenToUse)}<h3 class="klp-text klp-text--h4">何時不用</h3>${list(contract.whenNotToUse)}</div>
<div><h3 class="klp-text klp-text--h4">規則</h3>${list(contract.rules)}<h3 class="klp-text klp-text--h4">無障礙</h3>${list(contract.a11y)}</div>
<div><h3 class="klp-text klp-text--h4">可調參數</h3>${params}</div>
</div>
</section>`;
}

const CATALOG_CSS = `/* catalog 自身版面 */
body.catalog { margin: 0; display: grid; grid-template-columns: 16rem 1fr; min-height: 100vh; }
.catalog-nav { position: sticky; top: 0; align-self: start; max-height: 100vh; overflow: auto; padding: var(--klp-space-4); background: var(--klp-color-surface-inset); }
.catalog-nav ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--klp-space-1); }
.catalog-nav > ul { gap: var(--klp-space-4); }
.catalog-main { padding: var(--klp-space-6); display: flex; flex-direction: column; gap: var(--klp-space-8); min-width: 0; }
.catalog-section { display: flex; flex-direction: column; gap: var(--klp-space-4); padding-block: var(--klp-space-6); border-top: var(--klp-border-hairline) dashed var(--klp-color-divider); }
.catalog-header { display: flex; flex-direction: column; gap: var(--klp-space-2); }
.catalog-snippets { display: grid; grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr)); gap: var(--klp-space-4); }
.catalog-snippet { margin: 0; display: flex; flex-direction: column; gap: var(--klp-space-2); }
.catalog-preview { padding: var(--klp-space-4); border-radius: var(--klp-radius-panel); background: var(--klp-color-surface); min-width: 0; overflow: auto; }
.catalog-meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: var(--klp-space-4); }
.catalog-meta > div:last-child { grid-column: 1 / -1; }
.catalog-meta ul { margin: var(--klp-space-1) 0 var(--klp-space-3); padding-inline-start: var(--klp-space-4); }
@media (max-width: 48rem) { body.catalog { grid-template-columns: 1fr; } .catalog-nav { position: static; max-height: none; } }
/* 列印：每個元件獨立成區塊，不被切斷 */
@media print {
	body.catalog { display: block; background: var(--klp-color-app); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
	.catalog-nav { display: none; }
	.catalog-main { padding: 0; gap: var(--klp-space-4); }
	.catalog-section { break-inside: avoid; page-break-inside: avoid; break-before: page; }
	.catalog-section:first-child { break-before: auto; }
	.catalog-snippet, .catalog-meta > div { break-inside: avoid; page-break-inside: avoid; }
}
`;
