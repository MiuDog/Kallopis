// 編輯狀態：預設主題、切換、修改與還原、不合法值保留上一個合法狀態、匯入拒絕、localStorage 保存與損壞時回到預設。
import { beforeEach, describe, expect, test } from 'vitest';
import { DEFAULT_THEME_ID } from '../src/kit';
import { getPackage, importPackage, modifiedCount, reloadForTest, resetAll, selectTheme, setComponentProperty, setMeta, setToken, STORAGE_KEY, themeCss, tryToken } from '../src/theme/store';

const custom = {
	format: 'kallopis.design-package',
	version: 2,
	id: 'acme',
	name: 'Acme',
	base: 'paper',
	scheme: 'dark',
	tokens: { '--color-brand': 'oklch(62% .2 30)' },
	components: { button: { '--btn-height': '2rem' } },
};

beforeEach(() => {
	localStorage.clear();
	reloadForTest();
});

describe('預設與切換', () => {
	test('沒有保存內容時使用預設主題（Kallopis 暖紙）', () => {
		expect(getPackage().id).toBe(DEFAULT_THEME_ID);
		expect(DEFAULT_THEME_ID).toBe('parchment');
		expect(getPackage().base).toBe('paper');
		expect(modifiedCount()).toBe(Object.keys(getPackage().tokens).length);
	});

	test('公開站台帶 ?style= 進來時開啟該風格，並移除參數', () => {
		history.replaceState(null, '', '/studio/?style=swiss-brutal#/theme');
		reloadForTest();
		expect(getPackage().id).toBe('swiss-brutal');
		expect(location.search).toBe('');
		expect(location.hash).toBe('#/theme');
		reloadForTest();
		expect(getPackage().id).toBe('swiss-brutal');
	});

	test('master-ui 原生的 Moonstone 沒有任何覆寫', () => {
		expect(selectTheme('moonstone').ok).toBe(true);
		expect(modifiedCount()).toBe(0);
		expect(themeCss()).toBe('@layer theme, base, defaults, components, utilities;\n');
	});

	test('切換內建主題並保存', () => {
		expect(selectTheme('paper-dark').ok).toBe(true);
		expect(getPackage()).toMatchObject({ base: 'paper', scheme: 'dark' });
		expect(themeCss()).toContain('color-scheme: dark;');
		reloadForTest();
		expect(getPackage().id).toBe('paper-dark');
	});
});

describe('修改', () => {
	test('token 與元件變數修改後輸出到 CSS，還原後移除', () => {
		selectTheme('moonstone');
		expect(setToken('--color-brand', 'oklch(60% .2 280)').ok).toBe(true);
		expect(setComponentProperty('button', '--btn-height', '3rem').ok).toBe(true);
		expect(modifiedCount()).toBe(2);
		expect(themeCss()).toContain('--color-brand: oklch(60% .2 280);');
		expect(themeCss()).toMatch(/@layer components \{\n\t\.btn \{\n\t\t--btn-height: 3rem;/);
		setToken('--color-brand', null);
		setComponentProperty('button', '--btn-height', null);
		expect(getPackage().tokens).toEqual({});
		expect(getPackage().components).toBeUndefined();
	});

	test('不合法的值被拒絕，套用中的值維持上一個合法值', () => {
		setToken('--radius-control', '.5rem');
		const result = setToken('--radius-control', 'red');
		expect(result.ok).toBe(false);
		expect(getPackage().tokens['--radius-control']).toBe('.5rem');
		expect(tryToken('--radius-control', '1px; } body {').ok).toBe(false);
		expect(setComponentProperty('button', '--not-a-prop', '1px').ok).toBe(false);
		expect(setMeta({ id: 'Bad Id' }).ok).toBe(false);
		expect(getPackage().id).toBe(DEFAULT_THEME_ID);
	});

	test('還原全部只清掉修改，保留名稱與基準', () => {
		setMeta({ name: '我的', base: 'paper' });
		setToken('--color-brand', '#ff0066');
		resetAll();
		expect(getPackage()).toMatchObject({ name: '我的', base: 'paper', tokens: {} });
	});
});

describe('匯入', () => {
	test('合法設計包取代目前狀態', () => {
		expect(importPackage(JSON.stringify(custom)).ok).toBe(true);
		expect(getPackage()).toMatchObject({ id: 'acme', base: 'paper' });
		expect(themeCss()).toContain('--color-brand: oklch(62% .2 30);');
	});

	test.each([
		['非 JSON', '{'],
		['舊版 v1', JSON.stringify({ ...custom, version: 1 })],
		['未知 token', JSON.stringify({ ...custom, tokens: { '--klp-color-accent': '#fff' } })],
		['不合法的值', JSON.stringify({ ...custom, tokens: { '--color-brand': '12px' } })],
	])('拒絕%s，狀態不變', (_, input) => {
		setToken('--color-brand', '#123456');
		const before = structuredClone(getPackage());
		const result = importPackage(input);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.errors.length).toBeGreaterThan(0);
		expect(getPackage()).toEqual(before);
	});
});

describe('保存', () => {
	test('修改寫入 localStorage，重新載入後還原', () => {
		setToken('--color-brand', '#ff0066');
		reloadForTest();
		expect(getPackage().tokens['--color-brand']).toBe('#ff0066');
	});

	test('損壞或不合法的保存內容回到預設主題', () => {
		localStorage.setItem(STORAGE_KEY, '{not json');
		reloadForTest();
		expect(getPackage().id).toBe(DEFAULT_THEME_ID);
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...custom, tokens: { '--nope': '1px' } }));
		reloadForTest();
		expect(getPackage().id).toBe(DEFAULT_THEME_ID);
	});
});
