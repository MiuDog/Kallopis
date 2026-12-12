// 色彩運算：解析 CSS 色彩（oklch、hex、rgb、transparent）、OKLCH ⇄ sRGB、WCAG 2 對比、light-dark() 與 var() 展開。
// 產生器（derive.mjs）與規則檢查（rules.mjs）共用；純函式，Node 與瀏覽器皆可執行。

// ---------- CSS 字串工具 ----------

// 依最外層逗號切開函式參數
export function splitTop(args) {
	const parts = [];
	let depth = 0;
	let buf = '';
	for (const ch of args) {
		if (ch === '(') depth++;
		else if (ch === ')') depth--;
		if (ch === ',' && depth === 0) {
			parts.push(buf.trim());
			buf = '';
		} else buf += ch;
	}
	if (buf.trim()) parts.push(buf.trim());
	return parts;
}

// 找出 name( … ) 的範圍（括號成對）；找不到回傳 null
function findCall(value, name, from = 0) {
	const start = value.indexOf(`${name}(`, from);
	if (start === -1) return null;
	let depth = 0;
	for (let i = start + name.length; i < value.length; i++) {
		if (value[i] === '(') depth++;
		else if (value[i] === ')' && --depth === 0) return { start, end: i + 1, args: value.slice(start + name.length + 1, i) };
	}
	return null;
}

// 在某個明暗下展開 light-dark() 與 var()；lookup(name) 回傳該變數的原始值（未展開）
export function resolveValue(value, mode, lookup, depth = 0) {
	if (value == null) return null;
	if (depth > 24) throw new Error(`變數參照過深：${value}`);
	let v = String(value).trim();
	for (let call = findCall(v, 'light-dark'); call; call = findCall(v, 'light-dark')) {
		const [light, dark] = splitTop(call.args);
		v = v.slice(0, call.start) + (mode === 'dark' ? dark : light) + v.slice(call.end);
	}
	for (let call = findCall(v, 'var'); call; call = findCall(v, 'var')) {
		const [name, fallback] = splitTop(call.args);
		const raw = lookup(name.trim());
		const inner = raw != null ? resolveValue(raw, mode, lookup, depth + 1) : fallback != null ? resolveValue(fallback, mode, lookup, depth + 1) : null;
		if (inner == null) return null;
		v = v.slice(0, call.start) + inner + v.slice(call.end);
	}
	return v;
}

// ---------- 色彩解析 ----------

// 回傳 { l: 0–1, c, h（度，無色相時為 null）, alpha: 0–1 }；無法解析時回傳 null
export function parseColor(value) {
	if (value == null) return null;
	const v = String(value).trim().toLowerCase();
	if (v === 'transparent') return { l: 0, c: 0, h: null, alpha: 0 };
	let m = /^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+|none)(?:deg)?\s*(?:\/\s*([\d.]+%?))?\s*\)$/.exec(v);
	if (m) {
		const l = m[1].endsWith('%') ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
		const c = m[2].endsWith('%') ? (parseFloat(m[2]) / 100) * 0.4 : parseFloat(m[2]);
		const h = m[3] === 'none' ? null : parseFloat(m[3]);
		return { l, c, h: c === 0 ? null : h, alpha: parseAlpha(m[4]) };
	}
	m = /^#([0-9a-f]{3,8})$/.exec(v);
	if (m) {
		let hex = m[1];
		if (hex.length <= 4) hex = [...hex].map((x) => x + x).join('');
		const n = (i) => parseInt(hex.slice(i, i + 2), 16) / 255;
		return { ...srgbToOklch([n(0), n(2), n(4)]), alpha: hex.length === 8 ? n(6) : 1 };
	}
	m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/.exec(v);
	if (m) return { ...srgbToOklch([+m[1] / 255, +m[2] / 255, +m[3] / 255]), alpha: parseAlpha(m[4]) };
	return null;
}

function parseAlpha(a) {
	if (a == null) return 1;
	return a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a);
}

const round = (x, d) => {
	const f = 10 ** d;
	return Math.round(x * f) / f;
};
const trim = (x) => String(x).replace(/^0\./, '.').replace(/^-0\./, '-.');

// 輸出 oklch()；明度兩位小數（百分比）、彩度四位、色相一位
export function formatOklch({ l, c, h, alpha = 1 }) {
	const L = `${trim(round(Math.min(1, Math.max(0, l)) * 100, 2))}%`;
	const C = c < 0.00005 ? '0' : trim(round(c, 4));
	const H = c < 0.00005 || h == null ? 'none' : trim(round(((h % 360) + 360) % 360, 1));
	return alpha < 1 ? `oklch(${L} ${C} ${H} / ${trim(round(alpha, 3))})` : `oklch(${L} ${C} ${H})`;
}

// ---------- OKLCH ⇄ sRGB ----------

export function oklchToLinear({ l, c, h }) {
	const hr = ((h ?? 0) * Math.PI) / 180;
	const a = c * Math.cos(hr);
	const b = c * Math.sin(hr);
	const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [
		4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
		-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
		-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
	];
}

const toLinear = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const toGamma = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

export function srgbToOklch(rgb) {
	const [r, g, b] = rgb.map(toLinear);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
	const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
	const c = Math.hypot(A, B);
	return { l: L, c, h: c < 0.0001 ? null : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

export const inGamut = (color) => oklchToLinear(color).every((x) => x >= -0.0005 && x <= 1.0005);

// 超出 sRGB 時降低彩度（明度與色相不變），與瀏覽器的色域對應方向一致
export function clampChroma(color) {
	if (inGamut(color)) return color;
	let lo = 0;
	let hi = color.c;
	for (let i = 0; i < 24; i++) {
		const mid = (lo + hi) / 2;
		if (inGamut({ ...color, c: mid })) lo = mid;
		else hi = mid;
	}
	return { ...color, c: lo };
}

// sRGB（gamma 編碼、0–1、已裁切）
export function toSrgb(color) {
	return oklchToLinear(clampChroma(color)).map((x) => toGamma(Math.min(1, Math.max(0, x))));
}

// ---------- 對比 ----------

// 半透明色先疊在底色上（sRGB 空間混合，與瀏覽器相同）
export function composite(fg, bg) {
	if ((fg.alpha ?? 1) >= 1) return toSrgb(fg);
	const a = fg.alpha;
	const f = toSrgb(fg);
	const b = toSrgb(bg);
	return f.map((x, i) => x * a + b[i] * (1 - a));
}

export function luminance(rgb) {
	const [r, g, b] = rgb.map(toLinear);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG 2 對比值；bg 必須不透明（半透明底色先自行疊色）
export function contrast(fg, bg) {
	const lb = luminance(toSrgb(bg));
	const lf = luminance(composite(fg, bg));
	const [hi, lo] = lf > lb ? [lf, lb] : [lb, lf];
	return (hi + 0.05) / (lo + 0.05);
}

export function hueDistance(a, b) {
	const d = Math.abs((((a - b) % 360) + 360) % 360);
	return Math.min(d, 360 - d);
}

// ---------- 尺寸 ----------

// 轉成 px 數字（rem 以 16px 計）；無法解析回傳 null
export function toPx(value) {
	const m = /^(-?\d*\.?\d+)(px|rem|em)?$/.exec(String(value ?? '').trim());
	if (!m) return null;
	return m[2] === 'rem' || m[2] === 'em' ? parseFloat(m[1]) * 16 : parseFloat(m[1]);
}

export function toMs(value) {
	const m = /^(\d*\.?\d+)(ms|s)$/.exec(String(value ?? '').trim());
	if (!m) return null;
	return m[2] === 's' ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
}
