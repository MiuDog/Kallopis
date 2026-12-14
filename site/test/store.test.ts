// 編輯狀態（設計包 v3）：預設範本、?style= 進入、參數修改與規則拒絕（保留上一個合法狀態並記下原因）、
// 進階手改、還原到範本、匯入拒絕、localStorage 保存與損壞時回到預設。
import { beforeEach, describe, expect, test } from 'vitest';
import { DEFAULT_THEME_ID } from '../src/kit';
import {
	currentParams,
	getPackage,
	getRejection,
	importPackage,
	modifiedCount,
	reloadForTest,
	resetAll,
	selectTheme,
	setComponentProperty,
	setFont,
	setMeta,
	setParam,
	setToken,
	STORAGE_KEY,
	themeCss,
	tryToken,
} from '../src/theme/store';

const custom = {
	format: 'kallopis.design-package',
	version: 3,
	id: 'acme',
	name: 'Acme',
	base: 'paper',
	scheme: 'dark',
	params: { brand: { hue: 250, chroma: 0.12, lightness: 0.5 }, radius: { scale: 0.5 } },
	tokens: {},
	components: { button: { '--btn-height': '2rem' } },
};

beforeEach(() => {
	localStorage.clear();
	history.replaceState(null, '', '/studio/');
	reloadForTest();
});

describe('預設與範本', () => {
	test('沒有保存內容時使用預設範本（Kallopis 暖紙），尚未修改', () => {
		expect(getPackage().id).toBe(DEFAULT_THEME_ID);
		expect(DEFAULT_THEME_ID).toBe('parchment');
		expect(getPackage()).toMatchObject({ base: 'paper', version: 3 });
		expect(modifiedCount()).toBe(0);
	});

	test('公開站台帶 ?style= 進來時開啟該範本，並移除參數', () => {
		history.replaceState(null, '', '/studio/?style=swiss-brutal#/components/button');
		reloadForTest();
		expect(getPackage().id).toBe('swiss-brutal');
		expect(location.search).toBe('');
		expect(location.hash).toBe('#/components/button');
		reloadForTest();
		expect(getPackage().id).toBe('swiss-brutal');
	});

	test('設計頁帶 ?traits= 進來時先套上挑好的核心樣式', () => {
		history.replaceState(null, '', '/studio/?style=swiss-brutal&traits=spacing.none%2Cborder.thick#/');
		reloadForTest();
		expect(getPackage().id).toBe('swiss-brutal');
		expect(getPackage().params.line?.width).toBe(1.5);
		expect(getPackage().params.space).toMatchObject({ gap: 0, padding: 0.75 });
		expect(location.search).toBe('');
		expect(themeCss()).toContain('--contour-width: 1.5px');
		// 不認得的樣式略過，只開範本
		history.replaceState(null, '', '/studio/?style=swiss-brutal&traits=bogus.x#/');
		reloadForTest();
		expect(getPackage().params.line?.width).toBeUndefined();
	});

	test('master-ui 原生的 Moonstone 不輸出色彩覆寫，只帶自己的字型', () => {
		expect(selectTheme('moonstone').ok).toBe(true);
		expect(modifiedCount()).toBe(0);
		const css = themeCss();
		expect(css).not.toMatch(/--color-/);
		expect(css).toContain('--font-sans: "Inter", "Noto Sans TC", sans-serif;');
	});
});

describe('參數與規則', () => {
	test('調參數會推導 token 並輸出到 CSS', () => {
		selectTheme('moonstone');
		expect(setParam('radius.scale', 0.5).ok).toBe(true);
		expect(currentParams().radius.scale).toBe(0.5);
		expect(themeCss()).toContain('--radius-control: .3125rem;');
		expect(modifiedCount()).toBe(1);
		expect(getRejection()).toBeNull();
	});

	test('違反規則的參數被拒絕：保留上一個合法值，記下規則編號', () => {
		selectTheme('moonstone');
		setParam('neutral.contrast', 0.9);
		const result = setParam('neutral.contrast', 0.5);
		expect(result.ok).toBe(false);
		expect(currentParams().neutral.contrast).toBe(0.9);
		expect(getRejection()?.rules.some((v) => v.rule === 'R4')).toBe(true);
		expect(getRejection()?.what).toBe('灰階對比幅度');
		expect(setParam('neutral.contrast', 1).ok).toBe(true);
		expect(getRejection()).toBeNull();
	});

	test('主色撞到危險色的色相被 R7 拒絕', () => {
		selectTheme('moonstone');
		setParam('brand.chroma', 0.18);
		const result = setParam('brand.hue', 28);
		expect(result.ok).toBe(false);
		expect(getRejection()?.rules.some((v) => v.rule === 'R7')).toBe(true);
	});

	test('進階手改與元件變數一樣要合法；不合法時維持上一個合法值', () => {
		selectTheme('moonstone');
		expect(setToken('--radius-surface', '1rem').ok).toBe(true);
		expect(setToken('--radius-surface', 'red').ok).toBe(false);
		expect(getPackage().tokens['--radius-surface']).toBe('1rem');
		expect(setToken('--radius-chip', '9rem').ok).toBe(false);
		expect(tryToken('--radius-control', '1px; } body {').ok).toBe(false);
		expect(setComponentProperty('button', '--btn-height', '3rem').ok).toBe(true);
		expect(setComponentProperty('button', '--not-a-prop', '1px').ok).toBe(false);
		expect(setMeta({ id: 'Bad Id' }).ok).toBe(false);
		expect(modifiedCount()).toBe(2);
	});

	test('還原回到範本，保留名稱', () => {
		setMeta({ name: '我的' });
		setParam('radius.scale', 0.5);
		setToken('--color-brand', '#0066ff');
		expect(modifiedCount()).toBe(2);
		resetAll();
		expect(modifiedCount()).toBe(0);
		expect(getPackage()).toMatchObject({ name: '我的', id: DEFAULT_THEME_ID, tokens: {} });
	});
});

describe('字型與深淺模式', () => {
	test('換成目錄裡適合的字型：授權自動帶入，舞台載入該字型', () => {
		selectTheme('parchment');
		expect(setFont('body', 'Inter').ok).toBe(true);
		expect(getPackage().fonts?.body).toEqual({ family: 'Inter', license: 'OFL-1.1' });
		expect(modifiedCount()).toBe(1);
		const css = document.getElementById('studio-theme')?.textContent ?? '';
		expect(css).toContain('--font-family-sans:"Inter", "Noto Serif TC", sans-serif');
		expect(css).toContain('font-family:var(--font-family-sans)');
		expect([...document.querySelectorAll('link[data-kp-font]')].map((l) => (l as HTMLLinkElement).dataset.kpFont)).toContain('Inter');
	});

	test('不適合的字型被 R8 拒絕，保留原本的字型', () => {
		selectTheme('parchment');
		const before = getPackage().fonts?.mono?.family;
		const result = setFont('mono', 'Inter');
		expect(result.ok).toBe(false);
		expect(getPackage().fonts?.mono?.family).toBe(before);
		expect(getRejection()?.rules.some((v) => v.rule === 'R8')).toBe(true);
		expect(getRejection()?.what).toBe('等寬字型');
		expect(setFont('body', null).ok).toBe(false);
	});

	test('標題字型可以拿掉，改用內文字型', () => {
		selectTheme('parchment');
		expect(setFont('title', null).ok).toBe(true);
		expect(getPackage().fonts?.title).toBeUndefined();
	});

	test('深色主色參數兩種模式都要通過規則', () => {
		selectTheme('moonstone');
		expect(setParam('brand.darkLightness', 0.2).ok).toBe(true);
		expect(currentParams().brand.darkLightness).toBe(0.2);
		expect(themeCss()).toMatch(/--color-brand: light-dark\(/);
	});

	test('固定明暗的範本也跟著網頁切換：舞台不鎖 color-scheme', () => {
		selectTheme('paper-dark');
		const css = document.getElementById('studio-theme')?.textContent ?? '';
		expect(css).not.toMatch(/color-scheme/);
	});
});

describe('匯入', () => {
	test('合法設計包取代目前狀態', () => {
		expect(importPackage(JSON.stringify(custom)).ok).toBe(true);
		expect(getPackage()).toMatchObject({ id: 'acme', base: 'paper' });
		expect(themeCss()).toContain('--color-brand: oklch(50% .12 250);');
		// Studio 的明暗一律跟隨網頁，匯入檔的固定明暗不採用
		expect(getPackage().scheme).toBe('auto');
		expect(themeCss()).not.toContain('color-scheme');
	});

	test.each([
		['非 JSON', '{'],
		['舊版 v1', JSON.stringify({ ...custom, version: 1 })],
		['v2（沒有參數）', JSON.stringify({ ...custom, version: 2 })],
		['未知 token', JSON.stringify({ ...custom, tokens: { '--klp-color-accent': '#fff' } })],
		['不合法的值', JSON.stringify({ ...custom, tokens: { '--color-brand': '12px' } })],
		['違反規則', JSON.stringify({ ...custom, params: { neutral: { contrast: 0.5 } } })],
	])('拒絕%s，狀態不變並記下原因', (_, input) => {
		setParam('radius.scale', 0.8);
		const before = structuredClone(getPackage());
		const result = importPackage(input);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.errors.length).toBeGreaterThan(0);
		expect(getPackage()).toEqual(before);
		expect(getRejection()?.what).toBe('匯入');
	});
});

describe('保存', () => {
	test('修改寫入 localStorage，重新載入後還原', () => {
		setParam('radius.scale', 0.5);
		reloadForTest();
		expect(currentParams().radius.scale).toBe(0.5);
	});

	test('損壞或不合法的保存內容回到預設範本', () => {
		localStorage.setItem(STORAGE_KEY, '{not json');
		reloadForTest();
		expect(getPackage().id).toBe(DEFAULT_THEME_ID);
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...custom, tokens: { '--nope': '1px' } }));
		reloadForTest();
		expect(getPackage().id).toBe(DEFAULT_THEME_ID);
	});
});
