// 風格字型（R8）與淺色／深色兩種明暗：
// 字型目錄只收開放授權的字型；每套內建風格都有字型且授權與目錄相同；每套風格都跟著網頁切換明暗，兩種明暗都通過規則。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePackage, toCss } from '../lib/package.mjs';
import { derive } from '../lib/derive.mjs';
import { checkRules } from '../lib/rules.mjs';
import { parseColor, contrast } from '../lib/color.mjs';
import { FONT_LICENSES, FONT_ROLES, fontHref, fontTokens, fontViolations } from '../lib/fonts.mjs';
import { readKit } from '../scripts/kit-files.mjs';

const { context, themes } = readKit();
const catalog = context.fonts;
const bv = context.baseValues;
const pkg = (extra = {}) => ({ format: 'kallopis.design-package', version: 3, id: 'font-test', name: '字型測試', base: 'moonstone', params: {}, tokens: {}, ...extra });
const font = (family) => ({ family, license: catalog.find((f) => f.family === family)?.license ?? 'OFL-1.1' });
const okFonts = { body: font('Inter'), mono: font('JetBrains Mono'), cjk: font('Noto Sans TC') };
// 固定明暗的變體（Moonstone／Paper 的淺色版與深色版）本來就是為了固定明暗而存在，不在設計頁列出
const FIXED_VARIANTS = new Set(['moonstone-light', 'moonstone-dark', 'paper-light', 'paper-dark']);

test('字型目錄：字族不重複、只有開放授權、每個字型都有用途與 Google Fonts 網址', () => {
	const families = catalog.map((f) => f.family);
	assert.equal(new Set(families).size, families.length);
	for (const f of catalog) {
		assert.ok(FONT_LICENSES.includes(f.license), `${f.family} 的授權 ${f.license}`);
		assert.ok(f.roles.length > 0 && f.roles.every((r) => r in FONT_ROLES), `${f.family} 的用途`);
		assert.match(f.url, /^https:\/\/fonts\.google\.com\/specimen\//);
		assert.ok(f.weightRange || f.weights?.length, `${f.family} 沒有字重`);
		if (f.script === 'cjk') assert.deepEqual(f.roles, ['cjk']);
		if (f.roles.includes('mono')) assert.equal(f.category, 'mono');
	}
});

test('每套內建風格都有字型：在目錄裡、授權相同、符合用途（R8）', () => {
	for (const { data } of themes) {
		assert.ok(data.fonts, `${data.id} 沒有字型`);
		assert.deepEqual(fontViolations(data.fonts, catalog), [], data.id);
		for (const role of ['body', 'mono', 'cjk']) assert.ok(data.fonts[role], `${data.id} 缺 ${role}`);
	}
});

test('每套風格都跟著網頁切換明暗，淺色與深色都通過 R1～R7', () => {
	for (const { data } of themes) {
		if (!FIXED_VARIANTS.has(data.id)) assert.equal(data.scheme, 'auto', `${data.id} 的明暗是 ${data.scheme}`);
		const effective = { ...derive(data.params, data.base, bv), ...data.tokens };
		const violations = checkRules(effective, data.base, bv, { params: data.params, manual: data.tokens });
		assert.deepEqual(violations.map((v) => v.message), [], data.id);
	}
});

test('R8 拒絕：不在目錄、授權不符、等寬欄位放比例字、中文欄位放拉丁字、缺必填', () => {
	const rejected = (fonts, pattern) => {
		const result = parsePackage(pkg({ fonts }), context);
		assert.equal(result.ok, false);
		assert.ok(result.errors.some((e) => e.path === 'R8' && pattern.test(e.message)), result.errors.map((e) => e.message).join('；'));
	};
	assert.equal(parsePackage(pkg({ fonts: okFonts }), context).ok, true);
	rejected({ ...okFonts, body: { family: 'Helvetica Neue', license: 'OFL-1.1' } }, /不在字型目錄/);
	rejected({ ...okFonts, body: { family: 'Inter', license: 'Apache-2.0' } }, /授權應記為 OFL-1\.1/);
	rejected({ ...okFonts, mono: font('Inter') }, /等寬字型不能用/);
	rejected({ ...okFonts, cjk: font('Inter') }, /中文字型不能用/);
	rejected({ ...okFonts, body: font('Creepster') }, /內文字型不能用/);
	const { mono, ...noMono } = okFonts;
	rejected(noMono, /等寬字型必須指定/);
	// 沒有 fonts 的設計包（例如舊檔）仍可匯入，畫面用系統字型
	assert.equal(parsePackage(pkg(), context).ok, true);
});

test('字型 token：局部套用覆寫 --font-family-*，匯出寫進 master-ui 的掛勾；中文排在拉丁字之後', () => {
	const fonts = { ...okFonts, title: font('Fraunces'), figures: font('JetBrains Mono') };
	const scoped = fontTokens(fonts, catalog, { scoped: true });
	assert.equal(scoped['--font-family-sans'], '"Inter", "Noto Sans TC", sans-serif');
	assert.equal(scoped['--font-family-title'], '"Fraunces", "Noto Sans TC", serif');
	assert.equal(scoped['--font-family-mono'], '"JetBrains Mono", "Noto Sans TC", monospace');
	assert.equal(scoped['--font-family-figures'], '"JetBrains Mono", "Noto Sans TC", monospace');
	const root = fontTokens(fonts, catalog);
	assert.ok('--font-sans' in root && '--font-mono' in root && !('--font-family-sans' in root));
	const css = toCss(parsePackage(pkg({ fonts }), context), context);
	assert.match(css, /--font-sans: "Inter", "Noto Sans TC", sans-serif;/);
	assert.match(css, /Inter（OFL-1\.1）/);
	assert.doesNotMatch(css, /@import|url\(/);
});

test('字型下載網址：可變字型取 400..700 一個範圍，固定字重只取 400～700，單一字重不帶參數', () => {
	assert.equal(fontHref('Inter', catalog), 'https://fonts.googleapis.com/css2?family=Inter:wght@400..700&display=swap');
	assert.equal(fontHref('Noto Sans TC', catalog), 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400..700&display=swap');
	assert.equal(fontHref('IBM Plex Mono', catalog), 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap');
	assert.equal(fontHref('Press Start 2P', catalog), 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');
	assert.equal(fontHref('Not A Font', catalog), null);
});

test('深色主色：只改深色的主色，淺色不變；主色太亮時主色上的文字改成深色', () => {
	const params = { brand: { hue: 250, chroma: 0.12, lightness: 0.45, darkLightness: 0.35, darkChroma: 0.6 } };
	const d = derive(params, 'moonstone', bv);
	const [light, dark] = d['--color-brand'].replace(/^light-dark\(|\)$/g, '').split(/,\s*(?=oklch)/);
	assert.equal(parseColor(light).l.toFixed(2), '0.45');
	assert.equal(parseColor(dark).l.toFixed(2), '0.80');
	assert.ok(Math.abs(parseColor(dark).c - 0.072) < 0.002);
	const ink = d['--color-brand-ink'].replace(/^light-dark\(|\)$/g, '').split(/,\s*(?=oklch)/);
	assert.ok(contrast(parseColor(ink[1]), parseColor(dark)) >= 4.5, '深色主色上的文字要看得清楚');
	assert.equal(parsePackage(pkg({ params }), context).ok, true);
	// 單位值等於沒有設定
	assert.deepEqual(derive({ brand: { darkLightness: 0, darkChroma: 1 } }, 'moonstone', bv), {});
});

test('來源庫有深色主題時採用它的值：shadcn/ui 的深色主色接近白色，MUI 深色底色接近 #121212', () => {
	const byId = Object.fromEntries(themes.map((t) => [t.data.id, t.data]));
	const shadcn = derive(byId['mono-ink'].params, byId['mono-ink'].base, bv)['--color-brand'];
	assert.match(shadcn, /^light-dark\(oklch\(20\.5% 0 none\), oklch\(92\.2% 0 none\)\)$|^light-dark\(oklch\(20\.5% 0 0\), oklch\(92\.2% 0 0\)\)$/);
	const mui = derive(byId['cobalt-paper'].params, byId['cobalt-paper'].base, bv)['--color-surface-base'];
	const muiDark = parseColor(mui.replace(/^light-dark\(.*?\),\s*/, '').replace(/\)$/, ''));
	assert.ok(Math.abs(muiDark.l - parseColor('#121212').l) < 0.01, `MUI 深色底色 ${mui}`);
});
