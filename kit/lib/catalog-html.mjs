// 產生離線單頁 catalog：內嵌 master-ui 整份 CSS、設計包覆寫與所有元件規格，不發出任何外部請求；附列印樣式。
// 外框本身也用 master-ui 的 class（shell、nav、card、table、code-block、badge），只額外寫排版用的少量 CSS。

export const CATEGORY_LABELS = {
	Actions: '動作', Forms: '表單', Navigation: '導覽', Overlays: '浮層', Feedback: '回饋', 'Data display': '資料',
	Content: '內容', Typography: '文字', Media: '媒體', Structure: '結構', Materials: '材質', Layouts: '版面',
};
export const SCRIPT_LABELS = { none: '純 CSS', optional: '腳本可選', required: '需要腳本' };
export const KIND_LABELS = { root: '根', part: '部件', modifier: '變體' };

export function escapeHtml(text) {
	return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function orderedCategories(contracts) {
	return Object.keys(CATEGORY_LABELS)
		.map((id) => ({ id, label: CATEGORY_LABELS[id], items: contracts.filter((c) => c.category === id) }))
		.filter((g) => g.items.length);
}

// baseCss：master-ui 整份 CSS（standalone 或 paper）；resetCss：base.css；overrideCss：設計包輸出
export function buildCatalogHtml({ title = 'Kallopis Catalog', themeName = '', baseCss, resetCss = '', overrideCss = '', contracts }) {
	const groups = orderedCategories(contracts);
	const nav = groups.map((g) => `<details class="nav-group" open><summary class="nav-item nav-toggle">${g.label}<span class="nav-end">${g.items.length}</span></summary><div class="nav-sub">${g.items.map((c) => `<a class="nav-item" href="#${c.name}">${escapeHtml(c.title)}</a>`).join('')}</div></details>`).join('');
	const sections = groups.map((g) => `<h2 class="heading heading-xl catalog-group">${g.label}</h2>\n${g.items.map(renderSection).join('\n')}`).join('\n');
	return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
${resetCss}
${baseCss}
${overrideCss}
${CATALOG_CSS}
</style>
</head>
<body>
<div class="shell catalog">
<div class="shell-sidebar">
<p class="heading heading-sm">${escapeHtml(title)}</p>
${themeName ? `<p class="catalog-muted">主題：${escapeHtml(themeName)}</p>` : ''}
<nav class="nav" aria-label="元件">${nav}</nav>
</div>
<main class="shell-main" id="main" tabindex="-1">
<header class="catalog-hero">
<p class="eyebrow">master-ui ${contracts.length} 個元件</p>
<h1 class="heading heading-2xl">${escapeHtml(title)}</h1>
<p class="lead">每個元件的用途、正確標記、狀態與可調變數。元件 CSS 原樣來自 @master/ui（MIT）。</p>
</header>
${sections}
</main>
</div>
</body>
</html>
`;
}

function renderSection(c) {
	const rows = (items, cells) => items.map((item) => `<tr class="table-row">${cells(item).map((cell, i) => i === 0 ? `<th class="table-cell table-primary" scope="row">${cell}</th>` : `<td class="table-cell">${cell}</td>`).join('')}</tr>`).join('');
	const table = (caption, heads, body) => `<div class="catalog-table"><table class="table table-compact"><caption class="table-title">${caption}</caption><thead><tr class="table-row">${heads.map((h) => `<th class="table-heading" scope="col">${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
	const code = (text) => `<code class="code">${escapeHtml(text)}</code>`;
	const parts = [];
	parts.push(table('class', ['名稱', '類型', '說明'], rows(c.classes, (k) => [code(k.name), KIND_LABELS[k.kind] ?? k.kind, escapeHtml(k.description)])));
	if (c.states?.length) parts.push(table('狀態', ['狀態', '觸發', '說明'], rows(c.states, (s) => [escapeHtml(s.name), code(s.mark), escapeHtml(s.description)])));
	if (c.properties?.length) parts.push(table('可調變數', ['變數', '預設', '說明'], rows(c.properties, (p) => [code(p.name), code(p.default ?? '—'), escapeHtml(p.description)])));
	if (c.keyboard?.length) parts.push(table('鍵盤', ['按鍵', '動作'], rows(c.keyboard, (k) => [escapeHtml(k.keys), escapeHtml(k.action)])));
	const instead = c.instead?.length ? `<ul class="catalog-list">${c.instead.map((i) => `<li>${escapeHtml(i.when)} → 改用 <a class="link" href="#${i.use}">${escapeHtml(i.use)}</a></li>`).join('')}</ul>` : '';
	return `<section class="card catalog-section" id="${c.name}" aria-labelledby="${c.name}-title">
<header class="card-header">
<h3 class="card-title" id="${c.name}-title">${escapeHtml(c.title)} <span class="badge badge-sm">${escapeHtml(SCRIPT_LABELS[c.script] ?? c.script)}</span></h3>
<p class="card-description">${escapeHtml(c.description)}</p>
</header>
<div class="card-body catalog-body">
<p>${escapeHtml(c.use)}</p>
${instead}
<div class="catalog-preview">${c.example}</div>
<pre class="code-block" tabindex="0"><code>${escapeHtml(c.example)}</code></pre>
${parts.join('\n')}
</div>
</section>`;
}

const CATALOG_CSS = `/* catalog 自身排版（不改元件外觀） */
body { margin: 0; background: var(--color-surface-base); color: var(--color-text-body); font-family: var(--font-family-sans, system-ui, sans-serif); }
.catalog .shell-sidebar { padding: 1rem; }
.catalog .shell-main { padding: 2rem; display: flex; flex-direction: column; gap: 1.5rem; min-width: 0; }
.catalog-hero { display: flex; flex-direction: column; gap: .5rem; }
.catalog-group { margin: 1.5rem 0 0; }
.catalog-muted { color: var(--color-text-muted); font-size: var(--font-size-caption); margin: .25rem 0 1rem; }
.catalog-section { scroll-margin-top: 1rem; }
.catalog-body { display: flex; flex-direction: column; gap: 1rem; min-width: 0; }
.catalog-body p { margin: 0; }
.catalog-preview { padding: 1.5rem; border-radius: var(--radius-surface); background: var(--color-surface-tray); overflow: auto; }
.catalog-table { overflow-x: auto; }
.catalog-list { margin: 0; padding-inline-start: 1.25rem; color: var(--color-text-muted); }
.catalog .code-block { max-height: 16rem; overflow: auto; }
@media print {
	.catalog .shell-sidebar { display: none; }
	.catalog .shell-main { padding: 0; }
	.catalog-section { break-inside: avoid; page-break-inside: avoid; }
	.catalog-preview, .catalog-table, .code-block { break-inside: avoid; page-break-inside: avoid; }
	body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;
