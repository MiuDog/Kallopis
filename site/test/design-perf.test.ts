// 設計頁篩選效能（site/architecture.md「效能規則」）：jsdom 沒有真的排版，所以量的是工作量而不是毫秒——
// 點標籤或清除時不新建卡片、不讀排版（不觸發強制重排）；首次載入的強制排版次數是固定的常數，與卡片張數無關。
// 另外確認快取不出錯：標籤旁的張數、篩選結果、篩選掉的卡片放回來時的日夜都正確。
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, test } from 'vitest';
import { themes } from '../src/kit';
import { packageFamilies } from '../shared/fonts.js';

const stats = { forced: 0, reads: 0, created: 0 };
// 哪些卡片被量了高度（measureCards 每張卡讀一次 offsetHeight）
const heightReads = new Set<Element>();
const fontSet = Object.assign(new EventTarget(), { ready: new Promise(() => {}) });
let dirty = false;
const reset = () => Object.assign(stats, { forced: 0, reads: 0, created: 0 });

beforeAll(async () => {
	const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
	document.documentElement.innerHTML = html.replace(/<script[\s\S]*?<\/script>/g, '');
	location.hash = '#/design';
	(globalThis as any).ResizeObserver = class { observe() {} disconnect() {} };
	(document as any).fonts = fontSet;
	// jsdom 沒有排版：給格線 1400px（6 欄）、其他元素 220px 的寬度，讓縮放與量測的程式都會跑到
	Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get() { return this.id === 'browse-grid' ? 1400 : 220; } });
	// 寫入（樣式、DOM）之後的第一次排版讀取，在瀏覽器裡就是一次強制重排
	const read = () => {
		stats.reads++;
		if (dirty) {
			stats.forced++;
			dirty = false;
		}
	};
	const write = () => { dirty = true; };
	const gbcr = Element.prototype.getBoundingClientRect;
	Element.prototype.getBoundingClientRect = function () { read(); return gbcr.call(this); };
	for (const prop of ['offsetHeight', 'offsetWidth'] as const) {
		const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop)!;
		Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get() { read(); if (prop === 'offsetHeight') heightReads.add(this); return d.get!.call(this); } });
	}
	const gcs = window.getComputedStyle;
	window.getComputedStyle = function (el: Element, p?: string | null) { read(); return gcs.call(window, el, p); } as typeof window.getComputedStyle;
	const proto = Object.getPrototypeOf(document.body.style);
	for (const prop of ['width', 'height', 'left', 'top', 'zoom']) {
		const d = Object.getOwnPropertyDescriptor(proto, prop);
		if (d?.set) Object.defineProperty(proto, prop, { ...d, set(v) { write(); d.set!.call(this, v); } });
	}
	const ih = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML')!;
	Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, get: ih.get, set(v) { write(); ih.set!.call(this, v); } });
	for (const m of ['replaceChildren', 'append', 'appendChild', 'insertBefore'] as const) {
		const orig = (Element.prototype as any)[m] ?? (Node.prototype as any)[m];
		(Element.prototype as any)[m] = function (...a: unknown[]) { write(); return orig.apply(this, a); };
	}
	const create = document.createElement.bind(document);
	document.createElement = ((tag: string, o?: ElementCreationOptions) => {
		if (tag === 'article') stats.created++;
		return create(tag, o);
	}) as typeof document.createElement;
	reset();
	await import('../home/main.js');
}, 120_000);

const grid = () => document.getElementById('browse-grid')!;
const cards = () => [...grid().querySelectorAll<HTMLElement>('.kp-browse-card')];
const openPanel = () => document.getElementById('browse-search')!.dispatchEvent(new Event('focus'));
const clickTag = (tag: string) => {
	openPanel();
	const btn = document.querySelector<HTMLElement>(`[data-tag="${tag}"],[data-chip="${tag}"]`)!;
	reset();
	btn.click();
	return { ...stats };
};
const tagCount = (tag: string) => Number(document.querySelector(`[data-tag="${tag}"] small`)?.textContent);

describe('設計頁篩選', () => {
	let total = 0;
	test('首次載入：強制排版次數是常數', () => {
		total = cards().length;
		expect(total).toBeGreaterThan(300);
		expect(stats.created).toBe(total);
		expect(stats.forced).toBeLessThanOrEqual(12);
	});

	test('點標籤與取消：不建新卡、不讀排版', () => {
		openPanel();
		const expected = tagCount('component');
		const on = clickTag('component');
		expect(cards().length).toBe(expected);
		expect(cards().every((c) => c.classList.contains('kp-browse-component'))).toBe(true);
		const off = clickTag('component');
		expect(cards().length).toBe(total);
		for (const s of [on, off]) expect(s).toEqual({ forced: 0, reads: 0, created: 0 });
	});

	test('多個標籤取交集，面板上的張數與實際篩選結果一致', () => {
		openPanel();
		const groups = [...document.querySelectorAll<HTMLElement>('#browse-tags [data-tag]')].map((b) => b.dataset.tag!);
		for (const tag of groups.slice(0, 12)) {
			openPanel();
			const btn = document.querySelector<HTMLButtonElement>(`[data-tag="${tag}"]`)!;
			if (btn.disabled || btn.getAttribute('aria-pressed') === 'true') continue;
			const n = tagCount(tag);
			const s = clickTag(tag);
			expect(cards().length).toBe(n);
			expect(s).toEqual({ forced: 0, reads: 0, created: 0 });
			if (cards().length < 20) break;
		}
		document.getElementById('browse-clear')!.click();
		expect(cards().length).toBe(total);
	});

	test('篩選掉的卡片放回時沿用目前的日夜', () => {
		clickTag('screen');
		document.getElementById('global-mode-toggle')!.click();
		const mode = document.documentElement.dataset.klpMode;
		clickTag('screen');
		expect(cards().length).toBe(total);
		for (const c of cards()) expect((c.querySelector('[data-kp-style]') as HTMLElement).dataset.kpMode).toBe(mode);
	});

	test('字型檔晚到時只重量用到該字族的卡片', async () => {
		const styleOf = (c: Element) => (c.querySelector('[data-kp-style]') as HTMLElement).dataset.kpStyle!;
		const family = packageFamilies(themes.find((t) => t.id === styleOf(cards()[0]))!)[0];
		const using = new Set(themes.filter((t) => packageFamilies(t).includes(family)).map((t) => t.id));
		const expected = cards().filter((c) => using.has(styleOf(c)));
		reset();
		heightReads.clear();
		const e = new Event('loadingdone');
		(e as any).fontfaces = [{ family: `"${family}"` }];
		fontSet.dispatchEvent(e);
		fontSet.dispatchEvent(e);
		await new Promise((r) => setTimeout(r, 50));
		expect(stats.created).toBe(0);
		expect(stats.forced).toBeLessThanOrEqual(12);
		expect(expected.length).toBeGreaterThan(0);
		const measured = [...heightReads].filter((el) => el.classList.contains('kp-browse-card'));
		expect(new Set(measured)).toEqual(new Set(expected));
		// 沒有風格用到的字族（例如外框自己的字型）不重排
		reset();
		const other = new Event('loadingdone');
		(other as any).fontfaces = [{ family: 'Kallopis Frame Font' }];
		fontSet.dispatchEvent(other);
		await new Promise((r) => setTimeout(r, 50));
		expect(stats).toEqual({ forced: 0, reads: 0, created: 0 });
	});

	test('切換語言只在第一次建該語言的卡片，切回來直接沿用', () => {
		const btn = document.getElementById('lang-toggle-btn')!;
		reset();
		btn.click();
		expect(stats.created).toBe(total);
		reset();
		btn.click();
		expect(stats.created).toBe(0);
		expect(stats.forced).toBe(0);
	}, 120_000);
});
