// Studio 舞台的群組分頁：分頁只顯示圖示（無數字，名稱在 aria-label），一次只呈現目前分頁的群組，
// 第一頁是畫面預覽，點分頁或用方向鍵切換，#/components/<name> 進來時切到該元件的群組。
import { createElement } from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { Gallery } from '../src/catalog/Gallery';
import { categories } from '../src/kit';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeAll(() => {
	class Observer {
		observe() {}
		unobserve() {}
		disconnect() {}
	}
	Object.assign(globalThis, { IntersectionObserver: Observer, ResizeObserver: Observer });
	Element.prototype.scrollIntoView = () => {};
});
beforeEach(() => {
	localStorage.clear();
	host = document.createElement('div');
	document.body.append(host);
	root = createRoot(host);
});
afterEach(() => {
	act(() => root.unmount());
	host.remove();
	history.replaceState(null, '', '/');
});

const render = () => act(() => root.render(createElement(Gallery)));
const tabs = () => [...host.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
const panels = () => [...host.querySelectorAll('[role="tabpanel"]')];

describe('Studio 群組分頁', () => {
	test('分頁是圖示，沒有文字與數字，名稱放在 aria-label', () => {
		render();
		const list = tabs();
		expect(list.map((t) => t.getAttribute('aria-label'))).toEqual(['畫面預覽', ...categories.map((g) => g.label)]);
		for (const t of list) {
			expect(t.textContent).toBe('');
			expect(t.querySelector('svg')).not.toBeNull();
		}
		expect(host.querySelector('.studio-count')).toBeNull();
	});

	test('預設只顯示畫面預覽，沒有任何元件卡', () => {
		render();
		expect(panels()).toHaveLength(1);
		expect(tabs()[0]!.getAttribute('aria-selected')).toBe('true');
		expect(host.querySelector('.studio-devices')).not.toBeNull();
		expect(host.querySelectorAll('.studio-comp')).toHaveLength(0);
	});

	test('點分頁只呈現該群組的元件', () => {
		render();
		for (const [i, g] of categories.entries()) {
			act(() => tabs()[i + 1]!.click());
			expect(panels()).toHaveLength(1);
			expect(panels()[0]!.getAttribute('aria-labelledby')).toBe(tabs()[i + 1]!.id);
			const names = [...host.querySelectorAll('.studio-comp')].map((el) => el.id.replace(/^c-/, ''));
			expect(names).toEqual(g.items.map((c) => c.name));
			expect(host.querySelector('.studio-devices')).toBeNull();
		}
	});

	test('方向鍵切換分頁', () => {
		render();
		act(() => tabs()[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
		expect(tabs()[1]!.getAttribute('aria-selected')).toBe('true');
		act(() => tabs()[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })));
		expect(tabs()[0]!.getAttribute('aria-selected')).toBe('true');
		act(() => tabs()[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })));
		expect(tabs().at(-1)!.getAttribute('aria-selected')).toBe('true');
	});

	test('#/components/<name> 進來時切到該元件的群組並標示', () => {
		const g = categories[2]!;
		const c = g.items[0]!;
		history.replaceState(null, '', `/#/components/${encodeURIComponent(c.name)}`);
		render();
		const selected = tabs().find((t) => t.getAttribute('aria-selected') === 'true')!;
		expect(selected.getAttribute('aria-label')).toBe(g.label);
		expect(host.querySelector(`#c-${CSS.escape(c.name)}`)?.classList.contains('is-focused')).toBe(true);
	});
});
