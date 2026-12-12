// 參數產生器與規則 R1～R7（Studio v2 規格 SV-03、SV-04、SV-D1、SV-D2）：
// 單位參數重現基準；同參數同結果；每條規則各有一個刻意違反的例子，經 parsePackage 一律被拒絕。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePackage } from '../lib/package.mjs';
import { derive, unitParams } from '../lib/derive.mjs';
import { checkRules } from '../lib/rules.mjs';
import { readKit } from '../scripts/kit-files.mjs';

const { context } = readKit();
const bv = context.baseValues;
const pkg = (base, extra = {}) => ({ format: 'kallopis.design-package', version: 3, id: 'rule-test', name: '規則測試', base, params: {}, tokens: {}, ...extra });
const rejectedBy = (input, rule) => {
	const result = parsePackage(input, context);
	assert.equal(result.ok, false, `應被 ${rule} 拒絕`);
	assert.ok(result.errors.some((e) => e.code === 'rule' && e.path === rule), `應包含 ${rule}，實際：${result.errors.map((e) => e.message).join('；')}`);
};

for (const base of ['moonstone', 'paper']) {
	test(`${base}：單位參數不輸出任何 token，且基準本身通過全部規則`, () => {
		assert.deepEqual(derive(unitParams(bv, base), base, bv), {});
		assert.deepEqual(derive({}, base, bv), {});
		assert.deepEqual(checkRules({}, base, bv), []);
	});
}

test('同參數必得同結果；固定參數的輸出', () => {
	const params = { brand: { hue: 200, chroma: 0.15, lightness: 0.55 }, neutral: { hue: 40, chroma: 4, contrast: 1.05, light: -0.02 }, radius: { scale: 0.5 }, type: { scale: 1.1 } };
	const a = derive(params, 'moonstone', bv);
	assert.deepEqual(a, derive(structuredClone(params), 'moonstone', bv));
	// 彩度 .15 在 200° 超出 sRGB，降到色域內（明度與色相不變）
	assert.equal(a['--color-brand'], 'oklch(55% .0938 200)');
	assert.equal(a['--radius-control'], '.3125rem');
	assert.equal(a['--font-size-body'], '.9625rem');
	assert.match(a['--color-surface-base'], /^light-dark\(oklch\(96\.6% \.0032 305\), oklch\(19\.4% \.0076 305\)\)$/);
	assert.equal(parsePackage(pkg('moonstone', { params }), context).ok, true);
});

test('改主色時主色文字跟著轉，輔色只動色相', () => {
	const d = derive({ brand: { hue: 200 }, status: { info: 10 } }, 'moonstone', bv);
	assert.match(d['--color-brand-text'], /198/);
	assert.match(d['--color-info'], / 272\)/);
	assert.equal(d['--color-success'], undefined);
});

test('R1：表面明度順序被打亂', () => rejectedBy(pkg('moonstone', { tokens: { '--color-surface-tray': 'light-dark(oklch(99.9% 0 none), oklch(17.4% 0 none))' } }), 'R1'));
test('R2：文字層級順序被打亂', () => rejectedBy(pkg('paper', { tokens: { '--color-text-muted': 'light-dark(oklch(30% 0 none), oklch(69% 0 none))' } }), 'R2'));
test('R3：線條強度順序被打亂', () => rejectedBy(pkg('moonstone', { tokens: { '--color-line-hair': 'light-dark(oklch(22% .002 265 / .3), oklch(100% 0 none / .075))' } }), 'R3'));
test('R4：對比不足（參數把灰階壓平）', () => rejectedBy(pkg('moonstone', { params: { neutral: { contrast: 0.5 } } }), 'R4'));
test('R5：手改灰階不在參數推導的值上', () => rejectedBy(pkg('paper', { tokens: { '--color-surface-chip': 'light-dark(oklch(90% .05 30), oklch(100% 0 none / .08))' } }), 'R5'));
test('R6：圓角與字級順序被打亂', () => {
	rejectedBy(pkg('moonstone', { tokens: { '--radius-chip': '2rem' } }), 'R6');
	rejectedBy(pkg('moonstone', { tokens: { '--font-size-title': '.5rem' } }), 'R6');
	rejectedBy(pkg('moonstone', { tokens: { '--duration-press': '1s' } }), 'R6');
});
test('R7：主色與危險色同色相、狀態色彼此太近', () => {
	rejectedBy(pkg('moonstone', { params: { brand: { hue: 30, chroma: 0.18, lightness: 0.55 } } }), 'R7');
	rejectedBy(pkg('moonstone', { params: { status: { warning: -40 } } }), 'R7');
});
test('合法的進階手改會保留，並與參數結果合併', () => {
	const result = parsePackage(pkg('moonstone', { params: { radius: { scale: 0.5 } }, tokens: { '--radius-surface': '.75rem' } }), context);
	assert.equal(result.ok, true, JSON.stringify(result.errors));
	assert.equal(result.tokens.get('--radius-surface'), '.75rem');
	assert.equal(result.tokens.get('--radius-control'), '.3125rem');
	assert.equal(result.manual.size, 1);
});
