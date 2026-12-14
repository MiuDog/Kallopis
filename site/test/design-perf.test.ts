// 設計頁（先挑核心樣式，再列出相符的風格範例）的工作量與正確性（site/architecture.md「效能規則」）：
// jsdom 沒有真的排版，所以量的是工作量而不是毫秒——換樣式時不新建卡片、強制排版次數是固定的常數，與卡片張數無關；
// 另外確認排序、套用樣式的 CSS、進 Studio 的連結、放回頁面的卡片的日夜都正確。
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, test } from 'vitest';
import { packageFamilies } from '../shared/fonts.js';
import { applyTraits, rankStyles } from '../shared/traits.js';
import { STYLES } from '../home/styles.js';
import { themes } from '../src/kit';

const stats = { forced: 0, reads: 0, created: 0 };
// 哪些卡片的預覽被量了高度
const heightReads = new Set<Element>();
const fontSet = Object.assign(new EventTarget(), { ready: new Promise(() => {}) });
let dirty = false;
const reset = () => Object.assign(stats, { forced: 0, reads: 0, created: 0 });
const pkgs = STYLES.map((s) => themes.find((t) => t.id === s.id)!).filter(Boolean);

beforeAll(async () => {
	const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
	document.documentElement.innerHTML = html.replace(/<script[\s\S]*?<\/script>/g, '');
	location.hash = '#/design';
	(globalThis as any).ResizeObserver = class { observe() {} disconnect() {} };
	(document as any).fonts = fontSet;
	// 寫入（樣式、DOM）之後的第一次排版讀取，在瀏覽器裡就是一次強制重排
	const read = () => {
		stats.reads++;
		if (dirty) {
			stats.forced++;
			dirty = false;
		}
	};
	const write = () => { dirty = true; };
	// jsdom 沒有排版：卡片舞台 320×240，讓縮放與量測的程式都會跑到
	const sizes: Record<string, number> = { clientWidth: 320, clientHeight: 240, scrollWidth: 0 };
	for (const prop of Object.keys(sizes)) {
		Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get() { read(); return sizes[prop]; } });
	}
	const gbcr = Element.prototype.getBoundingClientRect;
	Element.prototype.getBoundingClientRect = function () { read(); return gbcr.call(this); };
	for (const prop of ['offsetHeight', 'offsetWidth'] as const) {
		const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop)!;
		Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get() { read(); if (prop === 'offsetHeight') heightReads.add(this.closest('.kp-browse-card') ?? this); return d.get!.call(this); } });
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
	const tc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent')!;
	Object.defineProperty(Node.prototype, 'textContent', { configurable: true, get: tc.get, set(v) { write(); tc.set!.call(this, v); } });
	for (const m of ['replaceChildren', 'append', 'appendChild', 'insertBefore', 'setAttribute'] as const) {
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
const stageOf = (c: Element) => c.querySelector<HTMLElement>('[data-kp-style]')!;
const idOf = (c: Element) => stageOf(c).dataset.kpStyle!.replace(/^pick-/, '');
const pick = (group: string, option: string) => {
	reset();
	document.querySelector<HTMLElement>(`#trait-picker [data-group="${group}"][data-option="${option}"]`)!.click();
	return { ...stats };
};

describe('設計頁：挑核心樣式', () => {
	test('首次載入：一頁 12 張範例，強制排版次數是常數', () => {
		expect(cards().length).toBe(12);
		expect(stats.created).toBe(12);
		expect(stats.forced).toBeLessThanOrEqual(4);
		expect(cards().map(idOf)).toEqual(pkgs.slice(0, 12).map((p) => p.id));
		for (const c of cards()) {
			expect(stageOf(c).dataset.kpStyle).not.toMatch(/^pick-/);
			expect(c.querySelector('.kp-browse-link')!.getAttribute('href')).toBe(`studio/?style=${idOf(c)}#/`);
			const zoom = Number(c.querySelector<HTMLElement>('.kp-browse-sample')!.style.zoom);
			expect(zoom).toBeCloseTo(Math.min(320 / 1040, 240 / 1), 5);
		}
		expect(document.getElementById('browse-more')!.hidden).toBe(false);
	});

	test('挑樣式：依相符程度排序、套上樣式，不建新卡，強制排版次數是常數', () => {
		const s1 = pick('border', 'none');
		const s2 = pick('spacing', 'none');
		const picks = { spacing: 'none', border: 'none' };
		const expected = rankStyles(pkgs, picks).slice(0, 12).map((p: { id: string }) => p.id);
		expect(cards().map(idOf)).toEqual(expected);
		for (const s of [s1, s2]) expect(s.forced).toBeLessThanOrEqual(4);
		const css = document.getElementById('kp-picks')!.textContent!;
		for (const c of cards()) {
			const id = idOf(c);
			expect(stageOf(c).dataset.kpStyle).toBe(`pick-${id}`);
			expect(css).toContain(`[data-kp-style="pick-${id}"]`);
			expect(c.querySelector('.kp-browse-link')!.getAttribute('href')).toBe(`studio/?style=${id}&traits=${encodeURIComponent('spacing.none,border.none')}#/`);
		}
		expect(css).toContain('--contour-width:0px');
		// 範例先套上挑的樣式：與 applyTraits 的結果一致
		expect(applyTraits(pkgs[0], picks).params.line.width).toBe(0);
		expect(document.querySelector('[data-group="border"][data-option="none"]')!.getAttribute('aria-pressed')).toBe('true');
	});

	test('同一組裡換選項是單選；再點一次取消；清除回到原本的樣子', () => {
		pick('border', 'thick');
		expect(document.querySelector('[data-group="border"][data-option="none"]')!.getAttribute('aria-pressed')).toBe('false');
		expect(cards()[0].querySelector('.kp-browse-link')!.getAttribute('href')).toContain(encodeURIComponent('spacing.none,border.thick'));
		pick('border', 'thick');
		expect(cards()[0].querySelector('.kp-browse-link')!.getAttribute('href')).toContain(`traits=${encodeURIComponent('spacing.none')}#`);
		const clear = document.querySelector<HTMLElement>('[data-trait-clear]')!;
		expect(clear.hidden).toBe(false);
		reset();
		clear.click();
		expect(stats.created).toBe(0);
		expect(clear.hidden).toBe(true);
		expect(document.getElementById('kp-picks')!.textContent).toBe('');
		expect(cards().map(idOf)).toEqual(pkgs.slice(0, 12).map((p) => p.id));
		for (const c of cards()) expect(stageOf(c).dataset.kpStyle).not.toMatch(/^pick-/);
	});

	test('顯示更多：每次多 12 張，只建新出現的卡片', () => {
		const more = document.getElementById('browse-more')!;
		reset();
		more.click();
		expect(cards().length).toBe(24);
		expect(stats.created).toBe(12);
		expect(stats.forced).toBeLessThanOrEqual(4);
		// 換樣式回到第一頁
		pick('corners', 'pill');
		expect(cards().length).toBe(12);
		pick('corners', 'pill');
	});

	test('放回頁面的卡片沿用目前的日夜', () => {
		pick('tone', 'warm');
		document.getElementById('global-mode-toggle')!.click();
		const mode = document.documentElement.dataset.klpMode;
		pick('tone', 'warm');
		for (const c of cards()) expect(stageOf(c).dataset.kpMode).toBe(mode);
	});

	test('字型檔晚到時只重量用到該字族的卡片', async () => {
		const family = packageFamilies(pkgs.find((p) => p.id === idOf(cards()[0]))!)[0];
		const expected = cards().filter((c) => packageFamilies(pkgs.find((p) => p.id === idOf(c))!).includes(family));
		reset();
		heightReads.clear();
		const e = new Event('loadingdone');
		(e as any).fontfaces = [{ family: `"${family}"` }];
		fontSet.dispatchEvent(e);
		fontSet.dispatchEvent(e);
		await new Promise((r) => setTimeout(r, 50));
		expect(stats.created).toBe(0);
		expect(stats.forced).toBeLessThanOrEqual(4);
		expect(expected.length).toBeGreaterThan(0);
		const measured = [...heightReads].filter((el) => el.classList.contains('kp-browse-card'));
		expect(new Set(measured)).toEqual(new Set(expected));
		// 沒有範例用到的字族（例如外框自己的字型）不重排
		reset();
		heightReads.clear();
		const other = new Event('loadingdone');
		(other as any).fontfaces = [{ family: 'Kallopis Frame Font' }];
		fontSet.dispatchEvent(other);
		await new Promise((r) => setTimeout(r, 50));
		expect(heightReads.size).toBe(0);
		expect(stats.forced).toBe(0);
	});

	test('切換語言只在第一次建該語言的卡片，切回來直接沿用', () => {
		const btn = document.getElementById('lang-toggle-btn')!;
		reset();
		btn.click();
		expect(stats.created).toBe(12);
		reset();
		btn.click();
		expect(stats.created).toBe(0);
	}, 120_000);
});
