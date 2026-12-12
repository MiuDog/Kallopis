// 風格字型與深淺模式：每套內建風格的局部 CSS 都帶自己的字型、不鎖明暗；字型只在需要時載入，同一字族只載一次。
import { describe, expect, test } from 'vitest';
import { themes } from '../src/kit';
import { scopedThemeCss } from '../shared/scoped-theme.js';
import { ensureFonts, normalizeFamily, onFontsLoaded } from '../shared/fonts.js';

describe('風格字型', () => {
	test.each(themes.map((t) => [t.id, t] as const))('%s：局部 CSS 帶字型、跟著網頁切換深淺', (_id, pkg) => {
		const css = scopedThemeCss(pkg, '[data-kp-style="x"]');
		expect(css).toContain('--font-family-sans:"');
		expect(css).toContain('--font-family-mono:"');
		expect(css).toContain('font-family:var(--font-family-sans)');
		expect(css).not.toMatch(/color-scheme/);
		expect(pkg.fonts?.body?.license).toMatch(/^(OFL-1\.1|Apache-2\.0)$/);
	});

	test('字型網址只取 Google Fonts 的 CSS，同一字族只載一次', () => {
		const pkg = themes.find((t) => t.id === 'parchment')!;
		const first = ensureFonts(pkg);
		expect(first.length).toBeGreaterThan(0);
		for (const href of first) expect(href).toMatch(/^https:\/\/fonts\.googleapis\.com\/css2\?family=[^&]+&display=swap$/);
		expect(ensureFonts(pkg)).toEqual([]);
		expect(document.querySelectorAll('link[rel="preconnect"]').length).toBe(2);
	});

	test('字型檔載好的通知：同一畫格合併一次，字族名稱去引號', async () => {
		const set = new EventTarget();
		const got: Set<string>[] = [];
		const stop = onFontsLoaded((f) => got.push(f), set as any);
		const fire = (...families: string[]) => {
			const e = new Event('loadingdone');
			(e as any).fontfaces = families.map((family) => ({ family }));
			set.dispatchEvent(e);
		};
		fire('"Noto Sans TC"');
		fire("'Inter'", 'Noto Sans TC');
		fire();
		await new Promise((r) => setTimeout(r, 50));
		expect(got).toEqual([new Set(['noto sans tc', 'inter'])]);
		stop();
		fire('Inter');
		await new Promise((r) => setTimeout(r, 50));
		expect(got.length).toBe(1);
		expect(normalizeFamily(' "Space Grotesk" ')).toBe('space grotesk');
	});
});
