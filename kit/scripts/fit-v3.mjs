// 一次性轉換：把 v2 內建設計包擬合成 v3 參數（Studio v2 規格 SV-D4）。
// 取最接近原色的參數組；違反規則時逐步把參數拉回基準，直到 R1～R7 全部通過。原始 v2 token 值不保留。
// 用法：node scripts/fit-v3.mjs（只轉換 version 2 的檔案；已是 v3 的略過）
import fs from 'node:fs';
import path from 'node:path';
import { parseColor, resolveValue, toPx } from '../lib/color.mjs';
import { derive, normalizeParams, PARAMS, unitParams } from '../lib/derive.mjs';
import { checkRules } from '../lib/rules.mjs';
import { KIT_ROOT, readKit } from './kit-files.mjs';

const kit = readKit();
const bv = kit.context.baseValues;
const dir = path.join(KIT_ROOT, 'themes');
const clamp = (key, v) => Math.min(PARAMS[key].max, Math.max(PARAMS[key].min, v));
const r = (x, d = 3) => Math.round(x * 10 ** d) / 10 ** d;

function roundParams(p) {
	const out = {};
	for (const [key, spec] of Object.entries(PARAMS)) {
		const [g, k] = key.split('.');
		const digits = Math.max(0, -Math.floor(Math.log10(spec.step)) + 1);
		(out[g] ??= {})[k] = r(p[g][k], digits);
	}
	return out;
}

function fit(data) {
	const base = data.base;
	const values = bv[base];
	const lookup = (n) => data.tokens?.[n] ?? values[n]?.raw ?? null;
	const now = (n, mode) => parseColor(resolveValue(lookup(n), mode, lookup));
	const was = (n, mode) => parseColor(values[n]?.[mode]);
	const unit = unitParams(bv, base);
	const p = structuredClone(unit);

	const brand = now('--color-brand', 'light');
	if (brand && data.tokens['--color-brand']) {
		p.brand.lightness = clamp('brand.lightness', brand.l);
		p.brand.chroma = clamp('brand.chroma', brand.c);
		p.brand.hue = brand.c > 0.02 && brand.h != null ? r(brand.h, 1) : unit.brand.hue;
	}
	for (const s of ['info', 'success', 'warning', 'danger']) {
		const a = now(`--color-${s}`, 'light');
		const b = was(`--color-${s}`, 'light');
		if (a?.h != null && b?.h != null) p.status[s] = clamp(`status.${s}`, r(((a.h - b.h + 540) % 360) - 180, 0));
	}
	// 灰階：surface-base 的明度決定位移，text-strong 決定對比幅度，表面彩度決定倍率，色相差決定偏移
	const center = { light: was('--color-surface-base', 'light').l, dark: was('--color-surface-base', 'dark').l };
	const tb = { light: now('--color-surface-base', 'light'), dark: now('--color-surface-base', 'dark') };
	p.neutral.light = clamp('neutral.light', r(tb.light.l - center.light));
	p.neutral.dark = clamp('neutral.dark', r(tb.dark.l - center.dark));
	const ts = now('--color-text-strong', 'light');
	const bs = was('--color-text-strong', 'light');
	p.neutral.contrast = clamp('neutral.contrast', r((ts.l - tb.light.l) / (bs.l - center.light), 2));
	const mean = (f) => ['--color-surface-base', '--color-surface-tray', '--color-surface-inset'].reduce((s, n) => s + f(n), 0) / 3;
	const ct = mean((n) => now(n, 'light').c);
	const cb = mean((n) => was(n, 'light').c);
	p.neutral.chroma = clamp('neutral.chroma', cb > 0 ? r(ct / cb, 1) : 1);
	if (tb.light.c > 0.004 && tb.light.h != null) {
		const bh = was('--color-surface-base', 'light').h ?? 0;
		p.neutral.hue = clamp('neutral.hue', r(((tb.light.h - bh + 540) % 360) - 180, 0));
	}
	const rc = toPx(data.tokens['--radius-control']);
	const rb = toPx(values['--radius-control'].light);
	if (rc != null && rb) p.radius.scale = clamp('radius.scale', r(rc / rb, 2));

	// 違反規則時：先處理色相（R7），再把灰階與主色逐步拉回基準
	const check = (q) => checkRules(derive(q, base, bv), base, bv);
	let q = normalizeParams(p, bv, base);
	if (check(q).some((v) => v.rule === 'R7')) {
		for (const s of ['warning', 'danger', 'info', 'success']) {
			const options = [...Array(19)].map((_, i) => -45 + i * 5).sort((a, b) => Math.abs(a - q.status[s]) - Math.abs(b - q.status[s]));
			// 取違反最少的選項；同樣少時取離原值最近的（options 已依距離排序）
			const count = (o) => {
				const t = structuredClone(q);
				t.status[s] = o;
				return check(t).filter((v) => v.rule === 'R7').length;
			};
			let best = q.status[s];
			let bestCount = count(best);
			for (const o of options) {
				const n = count(o);
				if (n < bestCount) [best, bestCount] = [o, n];
			}
			q.status[s] = best;
			if (!check(q).some((v) => v.rule === 'R7')) break;
		}
	}
	// 狀態色微調也分不開時（例如金色主色夾在警告與危險之間），降低主色彩度到不比較色相的程度（R7 只比較彩度 ≥ 0.04 的顏色）
	if (check(q).some((v) => v.rule === 'R7' && v.tokens.includes('--color-brand'))) q.brand.chroma = 0.035;
	const blend = (t) => {
		const out = structuredClone(q);
		for (const k of ['contrast', 'light', 'dark', 'chroma']) out.neutral[k] = r(unit.neutral[k] + t * (q.neutral[k] - unit.neutral[k]));
		out.brand.lightness = r(unit.brand.lightness + t * (q.brand.lightness - unit.brand.lightness), 4);
		return out;
	};
	let t = 1;
	while (check(blend(t)).length && t > 0) t = r(t - 0.05, 2);
	q = blend(t);
	const left = check(q);
	return { params: q, t, left };
}

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.kallopis.json'))) {
	const full = path.join(dir, file);
	const data = JSON.parse(fs.readFileSync(full, 'utf8'));
	if (data.version !== 2) continue;
	const { params, t, left } = fit(data);
	if (left.length) {
		console.error(`${file}：擬合後仍違反規則\n  ${left.map((v) => v.message).join('\n  ')}`);
		process.exitCode = 1;
		continue;
	}
	const isMaster = /^(moonstone|paper)(-|$)/.test(data.id);
	const out = {
		$schema: 'https://miudog.github.io/Kallopis/schemas/design-package.v3.json',
		format: data.format,
		version: 3,
		id: data.id,
		name: data.name,
		...(data.description ? { description: data.description } : {}),
		...(data.author ? { author: data.author } : {}),
		base: data.base,
		scheme: data.scheme ?? 'auto',
		params: roundParams(isMaster ? unitParams(bv, data.base) : params),
		tokens: {},
		...(data.components && Object.keys(data.components).length ? { components: data.components } : {}),
	};
	fs.writeFileSync(full, JSON.stringify(out, null, '\t') + '\n');
	console.log(`${file}：${isMaster ? '單位參數' : `擬合完成（保留 ${Math.round(t * 100)}% 灰階差異）`}`);
}
