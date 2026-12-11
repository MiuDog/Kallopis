// STUDIO-EDIT-1：匯入、拒絕不合法輸入時狀態不變、不合法值保留上一個合法值、localStorage 保存與損壞時回到預設。
import { beforeEach, describe, expect, test } from 'vitest';
import { DEFAULT_THEME_ID, themes } from '../src/kit';
import { exportPackage, getResolved, getState, importPackage, reloadForTest, resetAll, resetOverride, selectTheme, setOverride, STORAGE_KEY, themeCss } from '../src/theme/store';
import { formatValue, parseInput } from '../src/theme/values';

const custom = {
	format: 'kallopis.design-package',
	version: 1,
	id: 'acme',
	name: 'Acme',
	base: 'dark',
	tokens: { color: { brand: { $value: '#ff5500' } } },
	components: { button: { radius: { $value: { value: 2, unit: 'px' } } } },
};

beforeEach(() => {
	localStorage.clear();
	reloadForTest();
});

describe('預設與切換', () => {
	test('沒有保存內容時使用預設主題', () => {
		expect(getState().pkg.id).toBe(DEFAULT_THEME_ID);
		expect(themeCss()).toContain('--klp-color-brand');
	});

	test('切換內建主題會改變輸出的 CSS 並保存', () => {
		const before = themeCss();
		expect(selectTheme('cyber-neon-dark').ok).toBe(true);
		expect(themeCss()).not.toBe(before);
		expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).pkg.id).toBe('cyber-neon-dark');
	});

	test('每個內建主題都能解析', () => {
		for (const t of themes) expect(selectTheme(t.id).ok, t.id).toBe(true);
	});
});

describe('匯入', () => {
	test('合法設計包更新狀態，元件參數也套用', () => {
		expect(importPackage(JSON.stringify(custom))).toEqual({ ok: true });
		expect(getState().pkg.id).toBe('acme');
		expect(getResolved().get('color.brand')?.css).toBe('#ff5500');
		expect(getResolved().get('components.button.radius')?.css).toBe('2px');
	});

	const rejected: [string, unknown][] = [
		['損壞的 JSON', '{"format": '],
		['其他格式', JSON.stringify({ $schema: 'x', color: { brand: { $value: '#000000' } } })],
		['錯誤版本', JSON.stringify({ ...custom, version: 2 })],
		['不存在的 token', JSON.stringify({ ...custom, tokens: { color: { nope: { $value: '#000000' } } } })],
		['型別錯誤的值', JSON.stringify({ ...custom, tokens: { color: { brand: { $value: 12 } } } })],
		['指向不存在的別名', JSON.stringify({ ...custom, tokens: { color: { brand: { $value: '{color.nope}' } } } })],
	];
	for (const [name, input] of rejected) {
		test(`${name}被拒且狀態不變`, () => {
			setOverride('color.text', '#123456');
			const before = JSON.stringify(getState());
			const css = themeCss();
			const result = importPackage(input);
			expect(result.ok).toBe(false);
			if (!result.ok) expect(result.errors.length).toBeGreaterThan(0);
			expect(JSON.stringify(getState())).toBe(before);
			expect(themeCss()).toBe(css);
		});
	}
});

describe('編輯', () => {
	test('合法值立即套用，重設後回到設計包的值', () => {
		const original = getResolved().get('radius.control')?.css;
		expect(setOverride('radius.control', { value: 3, unit: 'px' }).ok).toBe(true);
		expect(getResolved().get('radius.control')?.css).toBe('3px');
		resetOverride('radius.control');
		expect(getResolved().get('radius.control')?.css).toBe(original);
	});

	test('不合法值被拒，仍使用上一個合法值', () => {
		setOverride('color.brand', '#00ff00');
		const result = setOverride('color.brand', { value: 4, unit: 'px' });
		expect(result.ok).toBe(false);
		expect(getResolved().get('color.brand')?.css).toBe('#00ff00');
		expect(setOverride('color.brand', '{color.nope}').ok).toBe(false);
		expect(getResolved().get('color.brand')?.css).toBe('#00ff00');
	});

	test('別名可以作為覆寫值', () => {
		expect(setOverride('color.brand', '{color.danger}').ok).toBe(true);
		expect(getResolved().get('color.brand')?.css).toBe('var(--klp-color-danger)');
	});

	test('重新整理後編輯仍在；全部重設清除修改', () => {
		setOverride('space.2', { value: 10, unit: 'px' });
		reloadForTest();
		expect(getState().overrides['space.2']).toEqual({ value: 10, unit: 'px' });
		resetAll();
		expect(getState().overrides).toEqual({});
	});

	test('匯出的設計包包含修改，並可原樣匯回', () => {
		setOverride('color.brand', '#abcdef');
		setOverride('components.button.height', { value: 40, unit: 'px' });
		const pkg = exportPackage({ id: 'mine', name: '我的主題' });
		resetAll();
		selectTheme('kallopis-dark');
		expect(importPackage(JSON.stringify(pkg)).ok).toBe(true);
		expect(getState().pkg.id).toBe('mine');
		expect(getResolved().get('color.brand')?.css).toBe('#abcdef');
		expect(getResolved().get('components.button.height')?.css).toBe('40px');
	});
});

describe('保存內容損壞', () => {
	test('無法解析的內容被捨棄，回到預設主題', () => {
		localStorage.setItem(STORAGE_KEY, '{not json');
		reloadForTest();
		expect(getState().pkg.id).toBe(DEFAULT_THEME_ID);
	});

	test('結構正確但設計包不合法時也回到預設主題', () => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ pkg: { ...custom, version: 9 }, overrides: {} }));
		reloadForTest();
		expect(getState().pkg.id).toBe(DEFAULT_THEME_ID);
	});
});

describe('欄位文字轉換', () => {
	test('各型別來回轉換', () => {
		expect(parseInput('dimension', '12px')).toEqual({ ok: true, value: { value: 12, unit: 'px' } });
		expect(parseInput('dimension', '12')).toMatchObject({ ok: false });
		expect(parseInput('color', '#AABBCC')).toEqual({ ok: true, value: '#aabbcc' });
		expect(parseInput('color', 'red')).toMatchObject({ ok: false });
		expect(parseInput('fontFamily', 'Inter, "Noto Sans TC"')).toEqual({ ok: true, value: ['Inter', 'Noto Sans TC'] });
		expect(parseInput('cubicBezier', '0.2, 0, 0, 1')).toEqual({ ok: true, value: [0.2, 0, 0, 1] });
		expect(parseInput('number', '{opacity.scrim}')).toEqual({ ok: true, value: '{opacity.scrim}' });
		expect(formatValue('color', { colorSpace: 'srgb', components: [1, 0, 0], alpha: 0.5, hex: '#ff0000' })).toBe('#ff000080');
		expect(formatValue('duration', { value: 200, unit: 'ms' })).toBe('200ms');
	});
});
