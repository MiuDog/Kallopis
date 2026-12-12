// 畫面預覽的規則：每套公開風格都有自己的畫面，而且只用 master-ui 元件與只負責排版的 kp-scr-* class；
// 標記裡的 inline style 只能設定元件變數或引用 token，CSS 不寫死任何色值、字型、陰影或圓角。
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STYLES } from '../home/styles.js';
import { hasScreen, screenHtml, screenIds } from '../shared/screens/index.js';

const root = resolve(__dirname, '..');
const masterCss = readFileSync(resolve(root, '../kit/vendor/master-ui/dist/standalone.css'), 'utf8');
const masterClasses = new Set([...masterCss.matchAll(/\.([a-z][a-z0-9-]*)/g)].map((m) => m[1]));
const LAYOUT = /^kp-scr(-[a-z0-9-]+)?$/;
const TOKEN_VALUE = /^(-?[\d.]+(px|%|rem|em|ms|s|deg|fr)?|var\(--(color|radius|shadow|font|chart|swatch|value|level|progress|gauge|heatmap|x|y|digit|from|to|start|end|presence|waveform|schedule|gantt)[a-z0-9-]*\)|url\(#[a-z0-9-]+\)|none)$/;
const STYLE_PROPS = /^(--[a-z0-9-]+|fill|stroke|stroke-width|stop-color|opacity)$/;

function classesOf(html: string) {
	return [...html.matchAll(/\sclass="([^"]*)"/g)].flatMap((m) => m[1]!.split(/\s+/).filter(Boolean));
}
function stylesOf(html: string) {
	return [...html.matchAll(/\sstyle="([^"]*)"/g)].flatMap((m) => m[1]!.split(';').map((d) => d.trim()).filter(Boolean));
}

describe('畫面預覽', () => {
	it('每套公開風格都有自己的畫面', () => {
		for (const s of STYLES) expect(hasScreen(s.id), s.id).toBe(true);
		for (const id of screenIds()) expect(STYLES.some((s) => s.id === id), id).toBe(true);
	});

	for (const id of screenIds()) {
		describe(id, () => {
			const en = screenHtml(id, 'en', 't');
			const zh = screenHtml(id, 'zh-Hant', 't');

			it('兩種語言都有內容，結構相同', () => {
				expect(en.length).toBeGreaterThan(1500);
				expect(classesOf(en)).toEqual(classesOf(zh));
			});

			it('只用 master-ui 元件與排版 class', () => {
				const bad = [...new Set(classesOf(zh))].filter((c) => !masterClasses.has(c) && !LAYOUT.test(c));
				expect(bad).toEqual([]);
				expect(zh).not.toMatch(/category-|identity-|klp-|kp-rep|kp-dock/);
			});

			it('inline style 只設定元件變數或引用 token', () => {
				const bad = stylesOf(zh).filter((d) => {
					const [prop, ...rest] = d.split(':');
					const value = rest.join(':').trim();
					return !STYLE_PROPS.test(prop!.trim()) || !TOKEN_VALUE.test(value);
				});
				expect(bad).toEqual([]);
			});

			it('不同風格的畫面不是同一份標記', () => {
				for (const other of screenIds()) if (other !== id) expect(screenHtml(other, 'zh-Hant', 't').replaceAll(other, id)).not.toEqual(zh);
			});
		});
	}

	it('排版 CSS 不寫死色值、字型、陰影或圓角', () => {
		const dir = resolve(root, 'shared/screens');
		const files = ['screens.css', ...readdirSync(resolve(dir, 'styles')).filter((f) => f.endsWith('.css')).map((f) => `styles/${f}`)];
		for (const f of files) {
			const css = readFileSync(resolve(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
			const decls = [...css.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/g)].map((m) => [m[1]!, m[2]!.trim()] as const);
			for (const [prop, value] of decls) {
				expect(value, `${f} ${prop}`).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(|oklab\(|\b(white|black)\b/i);
				if (/^(font-family|font)$/.test(prop)) expect(value, `${f} ${prop}`).toMatch(/^var\(--font-family-/);
				if (/shadow$/.test(prop)) expect(value, `${f} ${prop}`).toMatch(/^(var\(--shadow-[a-z-]+\)|none)$/);
				if (/radius$/.test(prop)) expect(value, `${f} ${prop}`).toMatch(/^(var\(--radius-[a-z-]+\)|0)$/);
				if (/^(color|background|background-color|border-color|outline-color|fill|stroke)$/.test(prop)) expect(value, `${f} ${prop}`).toMatch(/^(var\(--color-[a-z0-9-]+\)|transparent|none|currentColor)$/);
			}
		}
	});
});
