// 由開源庫的「風格配方」產生 Kallopis 設計包 v3（kit/themes/<id>.kallopis.json）。
// 配方（kit/library/styles.json）只記錄從來源庫取得的原始值：主色、文字色、表面色、狀態色、圓角、字級；
// 這裡把它們換算成設計參數，交給 parsePackage 驗證（含規則 R1～R7）。不符規則時做最小修正（見 buildPackage），
// 修正內容會印出來。
//
//   node kit/library/scripts/build-styles.mjs          產生或更新 kit/themes 下的復刻設計包
//   node kit/library/scripts/build-styles.mjs --check  只比對，不寫檔；有差異就失敗
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readKit, KIT_ROOT } from '../../scripts/kit-files.mjs';
import { parsePackage, formatError } from '../../lib/package.mjs';
import { parseColor } from '../../lib/color.mjs';
import { PARAMS } from '../../lib/derive.mjs';

const LIBRARY = path.join(KIT_ROOT, 'library');
const STATUS = ['info', 'success', 'warning', 'danger'];
const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const clamp = (key, v) => Math.min(PARAMS[key].max, Math.max(PARAMS[key].min, v));
const hueDelta = (a, b) => ((a - b + 540) % 360) - 180;

export function readLibrary(root = LIBRARY) {
	const json = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
	return { sources: json('sources.json'), styles: json('styles.json') };
}

// 配方 → 設計參數
export function recipeParams(recipe, baseValues) {
	const values = baseValues[recipe.base];
	const mode = recipe.scheme === 'dark' ? 'dark' : 'light';
	const base = (name) => parseColor(values[name][mode]);
	const from = recipe.from;
	const params = {};

	const brand = parseColor(from.primary);
	if (!brand) throw new Error(`${recipe.id}：無法解析主色 ${from.primary}`);
	params.brand = {
		hue: round(clamp('brand.hue', brand.h ?? 0), 1),
		chroma: round(clamp('brand.chroma', brand.c), 4),
		lightness: round(clamp('brand.lightness', brand.l), 4),
	};

	params.status = {};
	for (const s of STATUS) {
		const c = from[s] && parseColor(from[s]);
		if (!c || c.h == null || c.c < 0.03) continue;
		params.status[s] = Math.round(clamp(`status.${s}`, hueDelta(c.h, base(`--color-${s}`).h)));
	}

	params.neutral = {};
	const text = from.text && parseColor(from.text);
	if (text) {
		const b = base('--color-text-strong');
		const chroma = text.c < 0.0008 ? 0 : text.c / b.c;
		params.neutral.chroma = round(clamp('neutral.chroma', chroma), 1);
		if (chroma > 0 && text.h != null) params.neutral.hue = Math.round(clamp('neutral.hue', hueDelta(text.h, b.h)));
	}
	// 表面明度：文件記錄的明暗用 from.surface，另一種明暗用 dark／light 區塊（來源庫自己的深色或淺色主題）
	const other = mode === 'light' ? 'dark' : 'light';
	for (const [m, value] of [[mode, from.surface], [other, recipe[other]?.surface]]) {
		const surface = value && parseColor(value);
		if (!surface) continue;
		// 淺色模式只往暗處位移：基準的浮層表面已接近純白，再調亮會讓表面層級相等（R1）
		const raw = surface.l - parseColor(values['--color-surface-base'][m]).l;
		const shift = m === 'light' ? Math.min(0, raw) : raw;
		params.neutral[m] = round(clamp(`neutral.${m}`, shift), 3);
	}
	// 主色：params.brand 記淺色下的主色；來源有另一種明暗的主色時，深色主色以明度位移與彩度倍率表示
	const lightPrimary = parseColor(mode === 'light' ? from.primary : recipe.light?.primary ?? '');
	const darkPrimary = parseColor(mode === 'dark' ? from.primary : recipe.dark?.primary ?? '');
	if (lightPrimary && darkPrimary) {
		params.brand = {
			hue: round(clamp('brand.hue', (lightPrimary.c >= 0.02 ? lightPrimary.h : darkPrimary.h) ?? 0), 1),
			chroma: round(clamp('brand.chroma', lightPrimary.c), 4),
			lightness: round(clamp('brand.lightness', lightPrimary.l), 4),
		};
		const darkLightness = round(clamp('brand.darkLightness', darkPrimary.l - params.brand.lightness), 3);
		const darkChroma = lightPrimary.c >= 0.005 ? round(clamp('brand.darkChroma', darkPrimary.c / lightPrimary.c), 2) : 1;
		if (darkLightness !== 0) params.brand.darkLightness = darkLightness;
		if (darkChroma !== 1) params.brand.darkChroma = darkChroma;
	}
	if (from.contrast) params.neutral.contrast = clamp('neutral.contrast', from.contrast);

	if (from.radiusPx != null) {
		const control = parseFloat(values['--radius-control'].light) * 16;
		params.radius = { scale: round(clamp('radius.scale', from.radiusPx / control), 2) };
	}
	if (from.bodyPx != null) {
		const body = parseFloat(values['--font-size-body'].light) * 16;
		params.type = { scale: round(clamp('type.scale', from.bodyPx / body), 2) };
	}
	return params;
}

// 配方的字型只寫字族名稱；授權由字型目錄帶入（R8 會再核對一次）
export function recipeFonts(recipe, catalog) {
	if (!recipe.fonts) return undefined;
	const out = {};
	for (const [role, value] of Object.entries(recipe.fonts)) {
		if (role === 'note') continue;
		const font = catalog?.find((f) => f.family === value);
		out[role] = { family: value, license: font?.license ?? '未知' };
	}
	if (recipe.fonts.note) out.note = recipe.fonts.note;
	return out;
}

// 設計包的說明：配方有 desc 就用，沒有就由來源與數值組成
export function describe(recipe, source) {
	if (recipe.desc) return recipe.desc['zh-Hant'];
	const f = recipe.from;
	const lib = source ? `${source.name}${recipe.source.version ? ` ${recipe.source.version}` : ''}` : recipe.source.library;
	return `靈感來自 ${lib} 的預設值：主色 ${f.primary}、圓角 ${f.radiusPx}px、內文 ${f.bodyPx}px。`;
}

// 配方 → 設計包。規則不過時依序修正並記錄：R4 先縮小灰階明度位移；R7 把撞色的狀態色相往外推
export function buildPackage(recipe, sources, context) {
	const source = sources.find((s) => s.id === recipe.source.library);
	const params = recipeParams(recipe, context.baseValues);
	const tokens = { ...(recipe.tokens ?? {}) };
	if (recipe.from.ink) tokens['--color-brand-ink'] = recipe.from.ink;
	const pkg = {
		$schema: 'https://miudog.github.io/Kallopis/schemas/design-package.v3.json',
		format: 'kallopis.design-package',
		version: 3,
		id: recipe.id,
		name: recipe.name.en === recipe.name['zh-Hant'] ? recipe.name.en : `${recipe.name.en}（${recipe.name['zh-Hant']}）`,
		description: describe(recipe, source),
		author: `Kallopis，靈感來自 ${source?.name ?? recipe.source.library}（${source?.license ?? '未知授權'}）`,
		base: recipe.base,
		// 每套風格都有淺色與深色，跟著網頁的日夜切換；recipe.scheme 只表示來源文件記錄的是哪一種明暗
		scheme: 'auto',
		params,
		fonts: recipeFonts(recipe, context.fonts),
		tokens,
		...(recipe.components ? { components: recipe.components } : {}),
	};
	const first = repair(pkg, params, recipe, context);
	if (first.result.ok || !first.result.errors.every((e) => e.path === 'R7')) return first;
	// 來源的狀態色與主色互相擠壓時，改用基準的狀態色相再修一次
	const original = { ...params.status };
	params.status = {};
	const second = repair(pkg, params, recipe, context);
	if (second.result.ok) second.adjusted = { ...(second.adjusted ?? {}), status: [original, { ...params.status }] };
	return second;
}

function repair(pkg, params, recipe, context) {
	pkg.params = params;
	const adjusted = {};
	const note = (key, from, to) => {
		adjusted[key] ??= [from, to];
		adjusted[key][1] = to;
	};
	let result = parsePackage(pkg, context);
	let lastMoved = null;
	for (let i = 0; i < 60 && !result.ok; i++) {
		const rules = new Set(result.errors.map((e) => e.path));
		if ([...rules].some((r) => !['R4', 'R7'].includes(r))) break;
		if (rules.has('R4')) {
			const n = params.neutral;
			const failing = result.errors.find((e) => e.path === 'R4').violation.mode;
			const key = n[failing] ? failing : ['light', 'dark'].find((m) => n[m]);
			if (key) {
				const next = round(n[key] * 0.8, 3);
				note(`neutral.${key}`, n[key], Math.abs(next) < 0.004 ? 0 : next);
				n[key] = Math.abs(next) < 0.004 ? 0 : next;
			} else if (n.contrast != null && n.contrast !== 1) {
				note('neutral.contrast', n.contrast, 1);
				n.contrast = 1;
			} else break;
		}
		if (rules.has('R7')) {
			const v = result.errors.find((e) => e.path === 'R7').violation;
			// 兩個狀態色撞色時，移動剛才沒動過的那個，避免來回擺盪
			const names = v.tokens.map((t) => t.replace('--color-', ''));
			const status = names.find((t) => STATUS.includes(t) && t !== lastMoved) ?? names.find((t) => STATUS.includes(t)) ?? null;
			const other = v.tokens.map((t) => t.replace('--color-', '')).find((t) => t !== status);
			if (!status) break;
			const cur = params.status[status] ?? 0;
			const hueOf = (name) => {
				if (name === 'brand') return params.brand.hue;
				const h = parseColor(context.baseValues[recipe.base][`--color-${name}`].light).h;
				return h + (params.status[name] ?? 0);
			};
			const dir = Math.sign(hueDelta(hueOf(status), hueOf(other))) || 1;
			const next = Math.max(-45, Math.min(45, cur + 3 * dir));
			if (next === cur) break;
			note(`status.${status}`, cur, next);
			params.status[status] = next;
			lastMoved = status;
		}
		result = parsePackage(pkg, context);
	}
	return { pkg, result, adjusted: Object.keys(adjusted).length ? adjusted : null };
}

export function buildAll({ write = true } = {}) {
	const kit = readKit();
	const { sources, styles } = readLibrary();
	const problems = [];
	const report = [];
	for (const recipe of styles.styles) {
		const { pkg, result, adjusted } = buildPackage(recipe, sources.libraries, kit.context);
		if (!result.ok) {
			problems.push(`${recipe.id}：${result.errors.map(formatError).join('；')}`);
			continue;
		}
		const file = path.join(KIT_ROOT, 'themes', `${recipe.id}.kallopis.json`);
		const text = `${JSON.stringify(pkg, null, '\t')}\n`;
		const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
		if (current !== text) {
			if (write) fs.writeFileSync(file, text);
			else problems.push(`${recipe.id}：kit/themes/${recipe.id}.kallopis.json 與配方不一致，請執行 build-styles.mjs`);
		}
		report.push({ id: recipe.id, adjusted });
	}
	return { problems, report };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
	const check = process.argv.includes('--check');
	const { problems, report } = buildAll({ write: !check });
	for (const r of report) if (r.adjusted) console.log(`${r.id}：為符合規則調整 ${JSON.stringify(r.adjusted)}`);
	if (problems.length) {
		console.error(problems.join('\n'));
		process.exit(1);
	}
	console.log(`${check ? '檢查' : '產生'}完成：${report.length} 套復刻風格`);
}
