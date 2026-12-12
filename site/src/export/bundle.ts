// 匯出內容的組裝：只使用 kit 已提供的檔案與函式。設計包、主題 CSS、離線 catalog 與 zip 都先完整產生，再交給下載。
// zip 是給消費端的成品：master-ui 原樣檔（CSS、規格、行為腳本、授權）＋目前設計包與其 CSS＋離線 catalog＋使用範例。
import { strToU8, zipSync } from 'fflate';
import { buildCatalogHtml } from '../../../kit/lib/catalog-html.mjs';
import { fontCredits, fontFamilies, fontHref } from '../../../kit/lib/fonts.mjs';
import { contracts, fontCatalog, masterUiVersion, type DesignPackage } from '../kit';
import { parse, themeCss } from '../theme/store';

const VENDOR = '../../../kit/vendor/master-ui/';
// master-ui 的檔案：匯出時才載入，不放進首頁的程式包
const vendorFiles = import.meta.glob(
	[
		'../../../kit/vendor/master-ui/dist/standalone.css',
		'../../../kit/vendor/master-ui/dist/base.css',
		'../../../kit/vendor/master-ui/dist/themes/paper.css',
		'../../../kit/vendor/master-ui/dist/contracts.json',
		'../../../kit/vendor/master-ui/dist/theme.json',
		'../../../kit/vendor/master-ui/behaviors/*.js',
		'../../../kit/vendor/master-ui/LICENSE',
		'../../../kit/vendor/master-ui/THIRD_PARTY_NOTICES.md',
		'../../../kit/vendor/master-ui/README.md',
	],
	{ query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>;
const kitFiles = import.meta.glob(['../../../kit/schemas/design-package.v3.json', '../../../kit/AGENTS.md', '../../../kit/llms.txt'], { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

const baseCssPath = (pkg: DesignPackage) => `${VENDOR}dist/${pkg.base === 'paper' ? 'themes/paper.css' : 'standalone.css'}`;

export type Exported = { filename: string; type: string; data: Uint8Array | string };

function assertValid(pkg: DesignPackage) {
	const checked = parse(pkg);
	if (!checked.ok) throw new Error(`設計包不合法：${checked.errors.join('；')}`);
}

export function packageJson(pkg: DesignPackage): Exported {
	assertValid(pkg);
	return { filename: `${pkg.id}.kallopis.json`, type: 'application/json', data: JSON.stringify(pkg, null, '\t') + '\n' };
}

export function tokensCss(pkg: DesignPackage): string {
	assertValid(pkg);
	const base = pkg.base === 'paper' ? 'master-ui/dist/themes/paper.css' : 'master-ui/dist/standalone.css';
	return `/* ${pkg.name}（${pkg.id}）· 由 Kallopis Studio 匯出。載入在 ${base} 之後。 */\n${themeCss(pkg)}`;
}

export async function catalogHtml(pkg: DesignPackage): Promise<string> {
	assertValid(pkg);
	const [baseCss, resetCss] = await Promise.all([vendorFiles[baseCssPath(pkg)]!(), vendorFiles[`${VENDOR}dist/base.css`]!()]);
	return buildCatalogHtml({ title: `${pkg.name} · Kallopis Catalog`, themeName: pkg.name, baseCss, resetCss, overrideCss: themeCss(pkg), contracts }) as string;
}

export async function kitZip(pkg: DesignPackage): Promise<Exported> {
	const css = tokensCss(pkg);
	const root = `${pkg.id}-kit/`;
	const files: Record<string, Uint8Array> = {};
	const add = (path: string, text: string) => {
		files[root + path] = strToU8(text);
	};
	await Promise.all(Object.entries(vendorFiles).map(async ([path, load]) => add(`master-ui/${path.slice(VENDOR.length)}`, await load())));
	await Promise.all(Object.entries(kitFiles).map(async ([path, load]) => add(path.slice('../../../kit/'.length), await load())));
	add(`theme/${pkg.id}.kallopis.json`, packageJson(pkg).data as string);
	add(`theme/${pkg.id}.css`, css);
	add('catalog.html', await catalogHtml(pkg));
	add('index.html', usageHtml(pkg));
	add('README.md', readme(pkg));
	return { filename: `${pkg.id}-kit.zip`, type: 'application/zip', data: zipSync(files, { level: 6 }) };
}

// 風格字型：開放授權（SIL OFL／Apache），由 Google Fonts 提供；匯出的頁面直接連結，不把字型檔打包進來
const fontLinks = (pkg: DesignPackage) =>
	fontFamilies(pkg.fonts)
		.map((f: string) => fontHref(f, fontCatalog) as string | null)
		.filter((href): href is string => Boolean(href))
		.map((href: string) => `<link rel="stylesheet" href="${href.replace(/&/g, '&amp;')}">\n`)
		.join('');
const fontReadme = (pkg: DesignPackage) => {
	const list = fontCredits(pkg.fonts, fontCatalog) as { family: string; license: string | null; url: string | null }[];
	if (!list.length) return '';
	return `\n## 字型\n\n這套風格用的字型都是開放授權，可自由使用與再散布；\`index.html\` 從 Google Fonts 載入，也可以自行下載後放在同一個網站。\n\n${list.map((f) => `- ${f.family}：${f.license}（${f.url}）`).join('\n')}\n`;
};

function readme(pkg: DesignPackage) {
	const base = pkg.base === 'paper' ? 'master-ui/dist/themes/paper.css' : 'master-ui/dist/standalone.css';
	return `# ${pkg.name}

由 Kallopis Studio 匯出的 HTML/CSS 元件包。

- \`${base}\`：master-ui ${masterUiVersion} 的整套元件與基準主題（原樣，MIT 授權，見 master-ui/LICENSE）
- \`theme/${pkg.id}.css\`：這個設計包的覆寫，載入在上一個檔案之後
- \`theme/${pkg.id}.kallopis.json\`：設計包本身，可再匯入 Kallopis Studio 編輯；格式見 schemas/design-package.v3.json
- \`master-ui/dist/contracts.json\`：每個元件的 class、狀態、鍵盤與正確標記
- \`master-ui/behaviors/\`：需要腳本的元件（下拉、分頁、樹狀等）的參考行為，\`import { attach } from './master-ui/behaviors/index.js'; attach();\`
- \`catalog.html\`：離線元件目錄，可直接開啟或列印
${fontReadme(pkg)}`;
}

function usageHtml(pkg: DesignPackage) {
	const base = pkg.base === 'paper' ? 'master-ui/dist/themes/paper.css' : 'master-ui/dist/standalone.css';
	return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pkg.name.replace(/[<&]/g, '')}</title>
${fontLinks(pkg)}<link rel="stylesheet" href="master-ui/dist/base.css">
<link rel="stylesheet" href="${base}">
<link rel="stylesheet" href="theme/${pkg.id}.css">
</head>
<body style="margin: 0; padding: 2rem; background: var(--color-surface-base); color: var(--color-text-body); font-family: var(--font-family-sans)">
<h1 class="heading heading-xl">${pkg.name.replace(/[<&]/g, '')}</h1>
<p class="lead">完整元件清單與正確標記請開 <a class="link" href="catalog.html">catalog.html</a>。</p>
<p style="display: flex; gap: .5rem"><button type="button" class="btn btn-primary">主要動作</button><button type="button" class="btn">次要動作</button></p>
<script type="module">import { attach } from './master-ui/behaviors/index.js'; attach();</script>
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
