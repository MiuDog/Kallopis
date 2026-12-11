// 匯出內容的組裝：只使用 kit 已提供的檔案與函式。設計包、tokens.css、離線 catalog 與 zip 都先完整產生，再交給下載。
import { strToU8, zipSync } from 'fflate';
import { buildCatalogHtml } from '../../../kit/lib/catalog-html.mjs';
import { components, type DesignPackage } from '../kit';
import { parse, themeCss } from '../theme/store';

// kit 的原始檔：匯出時才載入，不放進首頁的程式包
const rawFiles = import.meta.glob(
	[
		'../../../kit/components/*/*.css',
		'../../../kit/components/*/*.contract.json',
		'../../../kit/lib/*.mjs',
		'../../../kit/scripts/*.mjs',
		'../../../kit/schemas/*.json',
		'../../../kit/tokens/base.tokens.json',
		'../../../kit/AGENTS.md',
		'../../../kit/llms.txt',
		'../../../kit/README.md',
		'../../../kit/MAPPING.md',
		'../../../kit/package.json',
		'../../../kit/fonts/fonts.css',
		'../../../kit/fonts/*.txt',
	],
	{ query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>;
const loadKitCss = () => import('../../../kit/dist/kit.css?raw').then((m) => m.default as string);

const KIT_PREFIX = '../../../kit/';

export type Exported = { filename: string; type: string; data: Uint8Array | string };

export function packageJson(pkg: DesignPackage): Exported {
	const checked = parse(pkg);
	if (!checked.ok) throw new Error(`設計包不合法：${checked.errors.join('；')}`);
	return { filename: `${pkg.id}.kallopis.json`, type: 'application/json', data: JSON.stringify(pkg, null, '\t') + '\n' };
}

export function tokensCss(pkg: DesignPackage): string {
	const checked = parse(pkg);
	if (!checked.ok) throw new Error(`設計包不合法：${checked.errors.join('；')}`);
	return `/* ${pkg.name}（${pkg.id}）· 由 Kallopis Studio 匯出 */\n${themeCss(checked.tokens)}`;
}

export async function catalogHtml(pkg: DesignPackage): Promise<string> {
	return buildCatalogHtml({ title: `${pkg.name} · Kallopis Catalog`, themeName: pkg.name, tokensCss: tokensCss(pkg), kitCss: await loadKitCss(), contracts: components }) as string;
}

// zip：可直接使用的 Kit（含目前主題）＋設計包＋離線 catalog；附 lib 與 scripts，解壓後可執行檢查器
export async function kitZip(pkg: DesignPackage): Promise<Exported> {
	const css = tokensCss(pkg);
	const files: Record<string, Uint8Array> = {};
	const add = (path: string, text: string) => {
		files[`${pkg.id}-kit/${path}`] = strToU8(text);
	};
	const entries = await Promise.all(Object.entries(rawFiles).map(async ([path, load]) => [path.slice(KIT_PREFIX.length), await load()] as const));
	for (const [path, text] of entries) add(path, text);
	add(`themes/${pkg.id}.kallopis.json`, packageJson(pkg).data as string);
	add('dist/tokens.css', css);
	add('dist/kit.css', await loadKitCss());
	add('dist/catalog.html', await catalogHtml(pkg));
	add('dist/catalog.json', JSON.stringify({ generatedBy: 'Kallopis Studio', components }, null, '\t') + '\n');
	add('index.html', usageHtml(pkg));
	return { filename: `${pkg.id}-kit.zip`, type: 'application/zip', data: zipSync(files, { level: 6 }) };
}

// zip 根目錄的最小使用範例
function usageHtml(pkg: DesignPackage) {
	return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pkg.name.replace(/[<&]/g, '')}</title>
<link rel="stylesheet" href="dist/tokens.css">
<link rel="stylesheet" href="dist/kit.css">
</head>
<body class="klp-theme" style="padding: var(--klp-space-6)">
<div class="klp-stack klp-stack--loose">
<h1 class="klp-text klp-text--h2">Kallopis Kit</h1>
<p class="klp-text klp-text--body">這個資料夾含有目前主題的 tokens.css、所有元件 CSS 與規格。完整元件清單請開 <a class="klp-link" href="dist/catalog.html">dist/catalog.html</a>；給 AI 的說明在 AGENTS.md。</p>
<div class="klp-row"><button type="button" class="klp-button klp-button--primary">主要動作</button><button type="button" class="klp-button">次要動作</button></div>
</div>
</body>
</html>
`;
}

export function download(file: Exported) {
	const blob = new Blob([file.data as BlobPart], { type: file.type });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = file.filename;
	document.body.append(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// 列印／存成 PDF：把離線 catalog 放進隱藏 iframe 後呼叫瀏覽器列印
export async function printCatalog(pkg: DesignPackage) {
	const html = await catalogHtml(pkg);
	const frame = document.createElement('iframe');
	frame.setAttribute('aria-hidden', 'true');
	frame.style.cssText = 'position:fixed;inset-inline-end:0;inset-block-end:0;width:0;height:0;border:0';
	frame.srcdoc = html;
	document.body.append(frame);
	await new Promise<void>((resolve) => frame.addEventListener('load', () => resolve(), { once: true }));
	frame.contentWindow?.focus();
	frame.contentWindow?.print();
	setTimeout(() => frame.remove(), 60_000);
}
