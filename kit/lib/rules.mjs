// 規則檢查（Studio v2 規格 R1～R7）：任何設計包的最終 token 都必須維持 master-ui 的層級關係。
// 順序一律由基準算出：基準裡兩值不同的配對，結果必須保持相同方向；基準裡相等的配對不受限制。
import { contrast, hueDistance, parseColor, resolveValue, toMs, toPx } from './color.mjs';
import { derive, isNeutral } from './derive.mjs';

const MODES = ['light', 'dark'];
const MODE_LABEL = { light: '淺色', dark: '深色' };
const short = (name) => name.replace(/^--(color-)?/, '');

export const RULES = {
	R1: '表面明度順序與基準相同',
	R2: '文字層級順序與基準相同',
	R3: '線條強度順序與基準相同',
	R4: '文字與主色文字的最低對比 4.5:1',
	R5: '灰階必須由參數線性推導',
	R6: '圓角、字級、時間的大小順序',
	R7: '狀態色與主色的色相要能分辨',
	R8: '字型必須是開放授權、在字型目錄裡且符合用途',
};

// 在某個明暗下解析 token：overrides 優先，其次基準原始值
function makeResolver(overrides, values) {
	const lookup = (name) => overrides[name] ?? values[name]?.raw ?? null;
	const cache = new Map();
	return (name, mode) => {
		const key = `${mode}${name}`;
		if (!cache.has(key)) cache.set(key, resolveValue(lookup(name), mode, lookup));
		return cache.get(key);
	};
}

// 兩兩比較：基準方向不同的配對，結果的方向必須相同；方向相反或變成相等都算違反
function orderViolations(rule, names, measure, baseMeasure, mode, unit, format = (x) => x.toFixed(3)) {
	const out = [];
	for (let i = 0; i < names.length; i++)
		for (let j = i + 1; j < names.length; j++) {
			const b = Math.sign(round(baseMeasure(names[i]) - baseMeasure(names[j])));
			if (b === 0) continue;
			const a = measure(names[i]);
			const c = measure(names[j]);
			if (a == null || c == null) continue;
			if (Math.sign(round(a - c)) !== b) {
				const [hi, lo] = b > 0 ? [names[i], names[j]] : [names[j], names[i]];
				const [vh, vl] = b > 0 ? [a, c] : [c, a];
				out.push({
					rule,
					mode,
					tokens: [hi, lo],
					actual: `${format(vh)} ${vh === vl ? '=' : '<'} ${format(vl)}`,
					need: `${short(hi)} 要大於 ${short(lo)}`,
					message: `${rule}（${MODE_LABEL[mode] ?? mode}）：${short(hi)} 的${unit}必須大於 ${short(lo)}，目前 ${format(vh)} 對 ${format(vl)}`,
				});
			}
		}
	return out;
}
const round = (x) => Math.round(x * 1e4) / 1e4;

/**
 * @param overrides 最終要覆寫的 token（產生器輸出＋進階手改）
 * @param base 'moonstone' | 'paper'
 * @param baseValues dist/base-values.json
 * @param options.params 有參數時檢查 R5（手改的灰階必須落在參數推導的值上）
 * @param options.manual 進階手改的 token（R5 只檢查這些）
 * @returns 違反清單；空陣列表示通過
 */
export function checkRules(overrides, base, baseValues, options = {}) {
	const values = baseValues[base];
	const now = makeResolver(overrides, values);
	const was = makeResolver({}, values);
	const col = (resolve, name, mode) => parseColor(resolve(name, mode));
	const v = [];

	for (const mode of MODES) {
		// R1：表面明度
		const surfaces = ['--color-surface-floating', '--color-surface-raised', '--color-surface-raised-low', '--color-surface-base', '--color-surface-inset', '--color-surface-tray'];
		v.push(...orderViolations('R1', surfaces, (n) => col(now, n, mode)?.l, (n) => col(was, n, mode)?.l, mode, '明度', (x) => `${(x * 100).toFixed(1)}%`));

		// R2：文字層級（對 surface-base 的對比）
		const texts = ['--color-text-strong', '--color-text-body', '--color-text-muted', '--color-text-disabled'];
		const cr = (resolve) => (n) => {
			const fg = col(resolve, n, mode);
			const bg = col(resolve, '--color-surface-base', mode);
			return fg && bg ? contrast(fg, bg) : null;
		};
		v.push(...orderViolations('R2', texts, cr(now), cr(was), mode, '對比', (x) => `${x.toFixed(2)}:1`));

		// R3：線條強度（透明度）
		const lines = ['--color-line-strong', '--color-line-contour', '--color-line-divider', '--color-line-hair'];
		v.push(...orderViolations('R3', lines, (n) => col(now, n, mode)?.alpha, (n) => col(was, n, mode)?.alpha, mode, '不透明度', (x) => x.toFixed(3)));

		// R4：最低對比
		for (const bgName of ['--color-surface-base', '--color-surface-raised']) {
			const bg = col(now, bgName, mode);
			if (!bg) continue;
			for (const fgName of ['--color-text-strong', '--color-text-body', '--color-text-muted', '--color-brand-text']) {
				const fg = col(now, fgName, mode);
				if (!fg) continue;
				const ratio = contrast(fg, bg);
				if (ratio < 4.5)
					v.push({ rule: 'R4', mode, tokens: [fgName, bgName], actual: `${ratio.toFixed(2)}:1`, need: '≥ 4.5:1', message: `R4（${MODE_LABEL[mode]}）：${short(fgName)} 對 ${short(bgName)} 只有 ${ratio.toFixed(2)}:1，需 ≥ 4.5:1` });
			}
		}

		// R7：色相可辨識（彩度太低的顏色沒有可辨識的色相，不比較）
		const hue = (n) => {
			const c = col(now, n, mode);
			return c && c.c >= 0.04 && c.h != null ? c.h : null;
		};
		const status = ['--color-info', '--color-success', '--color-warning', '--color-danger'];
		const pairs = [];
		for (let i = 0; i < status.length; i++) for (let j = i + 1; j < status.length; j++) pairs.push([status[i], status[j]]);
		pairs.push(['--color-brand', '--color-warning'], ['--color-brand', '--color-danger']);
		for (const [a, b] of pairs) {
			const ha = hue(a);
			const hb = hue(b);
			if (ha == null || hb == null) continue;
			const d = hueDistance(ha, hb);
			if (d < 30) v.push({ rule: 'R7', mode, tokens: [a, b], actual: `${d.toFixed(0)}°`, need: '≥ 30°', message: `R7（${MODE_LABEL[mode]}）：${short(a)} 與 ${short(b)} 的色相只差 ${d.toFixed(0)}°，需 ≥ 30°` });
		}
	}

	// R6：尺寸順序（不分明暗）
	const sizeRule = (names, parse, unit, strict) => {
		for (let i = 0; i + 1 < names.length; i++) {
			const a = parse(now(names[i], 'light'));
			const b = parse(now(names[i + 1], 'light'));
			if (a == null || b == null) continue;
			if (strict ? a >= b : a > b)
				v.push({ rule: 'R6', mode: 'both', tokens: [names[i], names[i + 1]], actual: `${a}${unit} ${strict ? '≥' : '>'} ${b}${unit}`, need: `${short(names[i])} ${strict ? '<' : '≤'} ${short(names[i + 1])}`, message: `R6：${short(names[i])}（${a}${unit}）必須${strict ? '小於' : '不大於'} ${short(names[i + 1])}（${b}${unit}）` });
		}
	};
	sizeRule(['--radius-chip', '--radius-control-sm', '--radius-control', '--radius-control-lg', '--radius-surface'], toPx, 'px', false);
	sizeRule(['--font-size-micro', '--font-size-label', '--font-size-caption', '--font-size-meta', '--font-size-secondary', '--font-size-control', '--font-size-body', '--font-size-title'], toPx, 'px', true);
	sizeRule(['--duration-press', '--duration-quick', '--duration-base'], toMs, 'ms', false);

	// R5：進階手改的灰階必須落在參數推導的值上（ΔL ≤ 0.5%、ΔH ≤ 2°）
	if (options.params && options.manual) {
		const derived = derive(options.params, base, baseValues);
		const target = makeResolver(derived, values);
		for (const name of Object.keys(options.manual)) {
			if (!isNeutral(name)) continue;
			for (const mode of MODES) {
				const a = col(now, name, mode);
				const b = col(target, name, mode);
				if (!a || !b) continue;
				const dl = Math.abs(a.l - b.l);
				const dh = a.c > 0.01 && b.c > 0.01 && a.h != null && b.h != null ? hueDistance(a.h, b.h) : 0;
				const dc = Math.abs(a.c - b.c);
				if (dl > 0.005 || dh > 2 || dc > 0.004 || Math.abs((a.alpha ?? 1) - (b.alpha ?? 1)) > 0.01)
					v.push({ rule: 'R5', mode, tokens: [name], actual: `ΔL ${(dl * 100).toFixed(1)}%、ΔH ${dh.toFixed(0)}°`, need: 'ΔL ≤ 0.5%、ΔH ≤ 2°', message: `R5（${MODE_LABEL[mode]}）：${short(name)} 是灰階，只能由灰階參數調整（偏離推導值 ΔL ${(dl * 100).toFixed(1)}%、ΔH ${dh.toFixed(0)}°）` });
			}
		}
	}
	return v;
}
