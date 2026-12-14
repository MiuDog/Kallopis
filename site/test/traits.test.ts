// 核心樣式（shared/traits.js）：每套內建風格套上任何一個選項、以及幾組常見的組合後，都仍是合法的設計包（R1～R8）；
// 排序把相符的範例放前面；網址參數能來回轉換。
import { describe, expect, test } from 'vitest';
import { parsePackage, toCss } from '../../kit/lib/package.mjs';
import { context, themes } from '../src/kit';
import { scopedThemeCss } from '../shared/scoped-theme.js';
import { applyTraits, classify, decodeTraits, encodeTraits, matchScore, rankStyles, TRAIT_GROUPS } from '../shared/traits.js';

const ok = (pkg: unknown) => {
	const r = parsePackage(pkg, context) as { ok: boolean; errors?: { message: string }[] };
	return r.ok ? '' : r.errors!.map((e) => e.message).join('；');
};

describe('核心樣式', () => {
	test('每套風格套上任一個選項都合法', () => {
		const bad: string[] = [];
		for (const pkg of themes)
			for (const g of TRAIT_GROUPS)
				for (const o of g.options) {
					const why = ok(applyTraits(pkg, { [g.id]: o.id }));
					if (why) bad.push(`${pkg.id} ${g.id}.${o.id}：${why}`);
				}
		expect(bad).toEqual([]);
	});

	test('極端組合也合法', () => {
		const combos = [
			{ corners: 'square', spacing: 'none', border: 'none', type: 'compact', font: 'mono' },
			{ corners: 'pill', spacing: 'loose', border: 'thick', type: 'large', font: 'serif' },
			{ corners: 'square', spacing: 'none', border: 'thin', type: 'large', font: 'sans' },
		];
		const bad: string[] = [];
		for (const pkg of themes)
			for (const picks of combos) {
				const why = ok(applyTraits(pkg, picks));
				if (why) bad.push(`${pkg.id} ${encodeTraits(picks)}：${why}`);
			}
		expect(bad).toEqual([]);
	});

	test('套上的樣式反映在分類與輸出的 CSS', () => {
		const pkg = applyTraits(themes[0]!, { corners: 'square', spacing: 'none', border: 'none', font: 'serif' });
		expect(classify(pkg)).toMatchObject({ corners: 'square', spacing: 'none', border: 'none', font: 'serif' });
		const css = scopedThemeCss(pkg, '.x');
		expect(css).toContain('--contour-width:0px');
		expect(css).toContain('--card-padding:.9375rem');
		expect(css).toContain('--bento-gap:0px');
		const parsed = parsePackage(pkg, context) as any;
		const out = toCss(parsed, context);
		expect(out).toContain('--contour-width: 0px');
		expect(out).toContain('--form-gap: 0px');
	});

	test('沒挑樣式時沒有任何改變', () => {
		const pkg = themes[3]!;
		expect(applyTraits(pkg, {})).toEqual({ ...pkg, params: pkg.params ?? {} });
		expect(scopedThemeCss(pkg, '.x')).not.toContain('--card-padding');
	});

	test('排序：相符的範例在前，同分保留原本的順序', () => {
		const picks = { corners: 'square', tone: 'vivid' };
		const ranked = rankStyles(themes, picks);
		const scores = ranked.map((p: any) => matchScore(p, picks));
		expect([...scores].sort((a, b) => b - a)).toEqual(scores);
		expect(scores[0]).toBe(2);
		expect(rankStyles(themes, {})).toEqual(themes);
	});

	test('網址參數來回轉換，不認得的略過', () => {
		const picks = { corners: 'pill', border: 'none', font: 'mono' };
		expect(decodeTraits(encodeTraits(picks))).toEqual(picks);
		expect(decodeTraits('corners.huge,foo.bar,border.thick')).toEqual({ border: 'thick' });
	});
});
