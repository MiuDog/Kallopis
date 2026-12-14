// 參數產生器（Studio v2 規格 SV-03）：少數設計參數 → 色彩、圓角、字級 token。
// 純函式：同參數必得同結果；以單位參數推導時不輸出任何 token（結果等於基準）。
// 基準值（baseValues）由 kit 建置時從 master-ui 發行的 CSS 展開成「每個 token 在淺色與深色下的實際值」，存於 dist/base-values.json。
import { clampChroma, contrast, formatOklch, parseColor, resolveValue, toPx } from './color.mjs';

// ---------- 參數 ----------

// 每個參數的範圍與單位值；Studio 的滑桿與設計包 schema 都由此產生
export const PARAMS = {
	'brand.hue': { min: 0, max: 360, step: 1, label: '主色色相', unit: '°' },
	'brand.chroma': { min: 0, max: 0.32, step: 0.005, label: '主色彩度' },
	'brand.lightness': { min: 0.15, max: 0.85, step: 0.005, label: '主色明度' },
	// 深色模式的主色：色相共用，明度與彩度相對淺色調整（來源庫有深色主題時取它的主色）
	'brand.darkLightness': { min: -0.7, max: 0.75, step: 0.005, label: '深色主色明度位移', unitValue: 0 },
	'brand.darkChroma': { min: 0, max: 2, step: 0.01, label: '深色主色彩度倍率', unit: '×', unitValue: 1 },
	'status.info': { min: -45, max: 45, step: 1, label: '資訊色相', unit: '°', unitValue: 0 },
	'status.success': { min: -45, max: 45, step: 1, label: '成功色相', unit: '°', unitValue: 0 },
	'status.warning': { min: -45, max: 45, step: 1, label: '警告色相', unit: '°', unitValue: 0 },
	'status.danger': { min: -45, max: 45, step: 1, label: '危險色相', unit: '°', unitValue: 0 },
	'neutral.hue': { min: -180, max: 180, step: 1, label: '灰階色相偏移', unit: '°', unitValue: 0 },
	'neutral.chroma': { min: 0, max: 20, step: 0.1, label: '灰階彩度倍率', unit: '×', unitValue: 1 },
	'neutral.contrast': { min: 0.5, max: 1.6, step: 0.01, label: '灰階對比幅度', unit: '×', unitValue: 1 },
	'neutral.light': { min: -0.15, max: 0.05, step: 0.005, label: '淺色明度位移', unitValue: 0 },
	'neutral.dark': { min: -0.08, max: 0.15, step: 0.005, label: '深色明度位移', unitValue: 0 },
	'radius.scale': { min: 0, max: 2.5, step: 0.05, label: '圓角比例', unit: '×', unitValue: 1 },
	'type.scale': { min: 0.85, max: 1.3, step: 0.01, label: '字級比例', unit: '×', unitValue: 1 },
	// 邊框：master-ui 所有邊框與輪廓線都用 --contour-width（基準 .5px）；0 是無邊框
	'line.width': { min: 0, max: 2, step: 0.25, label: '邊框粗細', unit: 'px', unitValue: 0.5 },
	// 間距：縮放元件的內距（padding、inset）與元件內項目之間的間隔（gap）；間隔可以到 0（無間距），內距保留最低一半以免文字貼邊
	'space.padding': { min: 0.5, max: 1.75, step: 0.05, label: '內距比例', unit: '×', unitValue: 1 },
	'space.gap': { min: 0, max: 2, step: 0.05, label: '間隔比例', unit: '×', unitValue: 1 },
};

// 間距參數作用的元件變數：[元件, 變數, 基準值, 種類]。取自 master-ui 規格的公開變數中預設值是固定長度的內距與間隔；
// 圖表類的細縫（chart、heatmap、meter 等）與 em 單位的變數不跟著縮放，以免資料圖形變形
export const SPACE_PROPS = [
	['card', '--card-padding', '1.25rem', 'padding'],
	['card', '--card-media-inset', '4px', 'padding'],
	['ticket', '--ticket-padding', '1.25rem', 'padding'],
	['pile', '--pile-inset', '.5rem', 'padding'],
	['button', '--btn-padding-x', '1rem', 'padding'],
	['button', '--btn-gap', '.5rem', 'gap'],
	['toolbar', '--toolbar-inset', '4px', 'padding'],
	['input', '--input-padding-x', '.75rem', 'padding'],
	['select', '--select-padding-x', '.75rem', 'padding'],
	['segmented', '--segmented-inset', '4px', 'padding'],
	['chip', '--chip-inset', '.25rem', 'padding'],
	['choice', '--choice-padding', '.875rem', 'padding'],
	['keypad', '--keypad-gap', '.5rem', 'gap'],
	['checklist', '--checklist-gap', '.75rem', 'gap'],
	['composer', '--composer-inset', '.5rem', 'padding'],
	['tabs', '--tabs-gap', '1.5rem', 'gap'],
	['navbar', '--navbar-padding-x', '1rem', 'padding'],
	['dock', '--dock-inset', '8px', 'padding'],
	['dock', '--dock-gap', '6px', 'gap'],
	['steps', '--steps-gap', '.75rem', 'gap'],
	['dialog', '--dialog-padding', '1.5rem', 'padding'],
	['popover', '--popover-padding', '1rem', 'padding'],
	['panel', '--panel-padding', '1rem', 'padding'],
	['menu', '--menu-inset', '4px', 'padding'],
	['listbox', '--listbox-inset', '4px', 'padding'],
	['toast', '--toast-inset', '1rem', 'padding'],
	['toast', '--toast-gap', '.5rem', 'gap'],
	['table', '--table-padding-x', '1rem', 'padding'],
	['table', '--table-padding-y', '.75rem', 'padding'],
	['list', '--list-padding-y', '.75rem', 'padding'],
	['list', '--list-gap', '.75rem', 'gap'],
	['sortable', '--sortable-inset', '.5rem', 'padding'],
	['kanban', '--kanban-gap', '.75rem', 'gap'],
	['kanban', '--kanban-inset', '.375rem', 'padding'],
	['kanban', '--kanban-item-gap', '.375rem', 'gap'],
	['kanban', '--kanban-padding', '.75rem', 'padding'],
	['file', '--file-padding', '.625rem', 'padding'],
	['carousel', '--carousel-gap', '1rem', 'gap'],
	['thread', '--thread-gap', '.75rem', 'gap'],
	['thread', '--thread-space', '1.25rem', 'gap'],
	['badge', '--badge-padding-x', '.4375rem', 'padding'],
	['bullets', '--bullets-gap', '.5rem', 'gap'],
	['bento', '--bento-gap', '1rem', 'gap'],
	['masonry', '--masonry-gap', '1rem', 'gap'],
	['form', '--form-gap', '1.25rem', 'gap'],
];

const NEUTRAL = /^--color-(surface-(base|tray|raised|raised-low|inset|inset-hover|floating|chip|inverse|inverse-high|inverse-low)|line-(hair|contour|divider|strong|mark)|text-(strong|body|muted|disabled|inverse)|focus|focus-halo|ink-(high|low|high-hover|low-hover|pressed|edge)|thumb-(low|on-high|on-low)|mark|mark-underline)$/;
export const isNeutral = (name) => NEUTRAL.test(name);
const STATUS = ['info', 'success', 'warning', 'danger'];
const RADIUS = ['--radius-chip', '--radius-control-sm', '--radius-control', '--radius-control-lg', '--radius-surface'];
const FONT_SIZE = ['--font-size-micro', '--font-size-label', '--font-size-caption', '--font-size-meta', '--font-size-secondary', '--font-size-control', '--font-size-body', '--font-size-title'];
const MODES = ['light', 'dark'];

const get = (obj, key) => key.split('.').reduce((o, k) => o?.[k], obj);
const set = (obj, key, value) => {
	const [a, b] = key.split('.');
	(obj[a] ??= {})[b] = value;
};

// 基準的主色（Moonstone：靛藍 284°；Paper：綠 155°）
export function baseBrand(baseValues, base) {
	const c = parseColor(baseValues[base]['--color-brand'].light);
	return { hue: round(c.h ?? 0, 1), chroma: round(c.c, 4), lightness: round(c.l, 4) };
}

// 單位參數：推導結果等於基準
export function unitParams(baseValues, base) {
	const params = { brand: baseBrand(baseValues, base) };
	for (const [key, spec] of Object.entries(PARAMS)) if ('unitValue' in spec) set(params, key, spec.unitValue);
	return params;
}

// 補齊缺漏並夾在範圍內；回傳新物件
export function normalizeParams(input, baseValues, base) {
	const unit = unitParams(baseValues, base);
	const out = {};
	for (const [key, spec] of Object.entries(PARAMS)) {
		const v = get(input, key);
		const n = typeof v === 'number' && Number.isFinite(v) ? v : get(unit, key);
		set(out, key, Math.min(spec.max, Math.max(spec.min, n)));
	}
	return out;
}

// 參數錯誤（型別或超出範圍），給 parsePackage 使用
export function paramErrors(input) {
	const errors = [];
	if (input == null || typeof input !== 'object' || Array.isArray(input)) return [{ path: 'params', code: 'schema', message: 'params 必須是物件' }];
	for (const [group, value] of Object.entries(input)) {
		if (!['brand', 'status', 'neutral', 'radius', 'type', 'line', 'space'].includes(group)) errors.push({ path: `params.${group}`, code: 'schema', message: '沒有這組參數' });
		else if (value == null || typeof value !== 'object') errors.push({ path: `params.${group}`, code: 'schema', message: '必須是物件' });
		else
			for (const [k, v] of Object.entries(value)) {
				const spec = PARAMS[`${group}.${k}`];
				if (!spec) errors.push({ path: `params.${group}.${k}`, code: 'schema', message: '沒有這個參數' });
				else if (typeof v !== 'number' || !Number.isFinite(v)) errors.push({ path: `params.${group}.${k}`, code: 'schema', message: '必須是數字' });
				else if (v < spec.min || v > spec.max) errors.push({ path: `params.${group}.${k}`, code: 'range', message: `必須介於 ${spec.min} 與 ${spec.max}` });
			}
	}
	return errors;
}

// ---------- 推導 ----------

const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const same = (a, b) => Math.abs(a.l - b.l) < 0.0006 && Math.abs(a.c - b.c) < 0.0006 && Math.abs((a.alpha ?? 1) - (b.alpha ?? 1)) < 0.002 && (a.c < 0.002 || hueClose(a.h, b.h));
const hueClose = (a, b) => a == null || b == null || Math.abs(((a - b + 540) % 360) - 180) < 0.6;
const pair = (light, dark) => (light === dark ? light : `light-dark(${light}, ${dark})`);

/**
 * @param params 設計參數（缺漏的以單位值補上）
 * @param base 'moonstone' | 'paper'
 * @param baseValues dist/base-values.json 的內容
 * @returns {Record<string, string>} 與基準不同的 token
 */
export function derive(params, base, baseValues) {
	const values = baseValues[base];
	const p = normalizeParams(params, baseValues, base);
	const unit = unitParams(baseValues, base);
	const out = {};
	const color = (name, mode) => parseColor(values[name]?.[mode]);
	const emit = (name, light, dark) => {
		const bl = color(name, 'light');
		const bd = color(name, 'dark');
		if (bl && bd && same(light, bl) && same(dark, bd)) return;
		out[name] = pair(formatOklch(clampChroma(light)), formatOklch(clampChroma(dark)));
	};

	// 灰階：以 surface-base 的明度為中心做對比縮放，再整體位移；彩度乘倍率、色相偏移（R5）
	const center = Object.fromEntries(MODES.map((m) => [m, color('--color-surface-base', m).l]));
	const shift = { light: p.neutral.light, dark: p.neutral.dark };
	for (const name of Object.keys(values)) {
		if (!isNeutral(name) || values[name].ref) continue;
		const [light, dark] = MODES.map((m) => {
			const c = color(name, m);
			const l = Math.min(1, Math.max(0, center[m] + p.neutral.contrast * (c.l - center[m]) + shift[m]));
			return { l, c: c.c * p.neutral.chroma, h: c.h == null ? null : c.h + p.neutral.hue, alpha: c.alpha };
		});
		emit(name, light, dark);
	}

	// 主色：brand 用參數的明度、彩度、色相；brand-text 保留基準明度（維持對比），彩度依比例、色相跟著轉
	const b0 = unit.brand;
	const ratio = b0.chroma > 0 ? p.brand.chroma / b0.chroma : 1;
	const turn = (h) => (h == null ? null : h + (p.brand.hue - b0.hue));
	const brand = { l: p.brand.lightness, c: p.brand.chroma, h: p.brand.hue, alpha: 1 };
	const brandDark = { l: Math.min(0.95, Math.max(0.15, p.brand.lightness + p.brand.darkLightness)), c: Math.min(0.32, p.brand.chroma * p.brand.darkChroma), h: p.brand.hue, alpha: 1 };
	const brandOf = { light: brand, dark: brandDark };
	emit('--color-brand', brand, brandDark);
	const [tl, td] = MODES.map((m) => {
		const c = color('--color-brand-text', m);
		return { l: c.l, c: c.c * ratio * (m === 'dark' ? p.brand.darkChroma : 1), h: turn(c.h), alpha: 1 };
	});
	emit('--color-brand-text', tl, td);
	// 主色上的文字：基準是淺色字；主色太亮、淺色字的對比不到 3:1 時改用深色字
	const [il, id] = MODES.map((m) => {
		const ink = { ...color('--color-brand-ink', m), h: turn(color('--color-brand-ink', m).h) };
		const fill = clampChroma(brandOf[m]);
		const dark = { l: 0.2, c: Math.min(0.04, fill.c * 0.3), h: fill.h, alpha: 1 };
		return contrast(ink, fill) < 3 && contrast(dark, fill) > contrast(ink, fill) ? dark : ink;
	});
	emit('--color-brand-ink', il, id);

	// 狀態色（輔色）：基準色相加上各自的微調（R7 限制間距）
	for (const s of STATUS) {
		const name = `--color-${s}`;
		const [light, dark] = MODES.map((m) => {
			const c = color(name, m);
			return { ...c, h: c.h == null ? null : c.h + p.status[s] };
		});
		emit(name, light, dark);
	}

	// 圓角與字級：等比縮放，順序自然保持（R6）
	const scale = (names, k, digits) => {
		if (k === 1) return;
		for (const name of names) {
			const px = toPx(values[name]?.light);
			if (px == null) continue;
			out[name] = `${round((px * k) / 16, digits)}rem`.replace(/^0\./, '.');
		}
	};
	scale(RADIUS, p.radius.scale, 4);
	scale(FONT_SIZE, p.type.scale, 5);

	// 邊框粗細：所有邊框共用一個變數
	if (p.line.width !== PARAMS['line.width'].unitValue) out['--contour-width'] = p.line.width === 0 ? '0px' : `${round(p.line.width, 2)}px`.replace(/^0\./, '.');
	return out;
}

/**
 * 間距參數推導出的元件變數（與基準不同的才輸出）
 * @returns {Record<string, Record<string, string>>} 元件名稱 → { 變數: 值 }
 */
export function deriveComponents(params) {
	const out = {};
	const padding = params?.space?.padding ?? 1;
	const gap = params?.space?.gap ?? 1;
	if (padding === 1 && gap === 1) return out;
	for (const [component, name, value, kind] of SPACE_PROPS) {
		const k = kind === 'gap' ? gap : padding;
		if (k === 1) continue;
		const m = /^(-?[\d.]+)(rem|px)$/.exec(value);
		const n = round(Number(m[1]) * k, m[2] === 'px' ? 2 : 4);
		(out[component] ??= {})[name] = n === 0 ? '0px' : `${n}${m[2]}`.replace(/^0\./, '.');
	}
	return out;
}

// ---------- 基準值 ----------

// 從 master-ui 的 :root 變數（readThemeValues 的結果）展開 theme.json 每個 token 在兩種明暗下的實際值
// ref：原始值是否含 var()（含參照的 token 跟著被參照者走，產生器不另外輸出）
export function resolveBaseValues(themeTokens, cssValues) {
	const out = {};
	const lookup = (name) => cssValues.get(name) ?? null;
	for (const { name } of themeTokens) {
		const raw = cssValues.get(name);
		if (raw == null) continue;
		out[name] = { raw, ref: /var\(/.test(raw), light: resolveValue(raw, 'light', lookup), dark: resolveValue(raw, 'dark', lookup) };
	}
	return out;
}
