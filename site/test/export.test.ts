// STUDIO-EXPORT-1：匯出的 zip 解壓後能通過 kit 檢查器、離線 catalog 帶有修改後的主題、設計包可原樣匯回。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { beforeEach, expect, test } from 'vitest';
import { runCheck } from '../../kit/scripts/check.mjs';
import { catalogHtml, kitZip, packageJson, tokensCss } from '../src/export/bundle';
import { exportPackage, getResolved, importPackage, reloadForTest, resetAll, selectTheme, setOverride } from '../src/theme/store';

beforeEach(() => {
	localStorage.clear();
	reloadForTest();
	setOverride('color.brand', '#ff0066');
	setOverride('components.button.radius', { value: 0, unit: 'px' });
});

test('設計包與 tokens.css 含有修改', () => {
	const pkg = exportPackage({ id: 'mine', name: '我的主題' });
	const file = packageJson(pkg);
	expect(file.filename).toBe('mine.kallopis.json');
	const css = tokensCss(pkg);
	expect(css).toContain('--klp-color-brand: #ff0066;');
	expect(css).toContain('--klp-button-radius: 0px;');
});

test('不合法的 id 無法匯出', () => {
	expect(() => packageJson(exportPackage({ id: 'Not Valid', name: 'x' }))).toThrow();
});

test('離線 catalog 內嵌修改後的主題與全部元件，沒有外部資源', async () => {
	const html = await catalogHtml(exportPackage({ id: 'mine', name: '我的主題' }));
	expect(html).toContain('--klp-color-brand: #ff0066;');
	expect(html).toContain('break-inside: avoid');
	expect(html).toContain('id="button"');
	expect(html).not.toMatch(/<link\b|<script\b[^>]*src=|url\(\s*['"]?https?:/);
});

test('zip 解壓後通過 kit 檢查器，且設計包可匯回還原畫面', async () => {
	const pkg = exportPackage({ id: 'mine', name: '我的主題' });
	const zip = await kitZip(pkg);
	expect(zip.filename).toBe('mine-kit.zip');
	const files = unzipSync(zip.data as Uint8Array);
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'klp-export-'));
	try {
		for (const [name, bytes] of Object.entries(files)) {
			const target = path.join(dir, name);
			fs.mkdirSync(path.dirname(target), { recursive: true });
			fs.writeFileSync(target, bytes);
		}
		const root = path.join(dir, 'mine-kit');
		for (const required of ['index.html', 'AGENTS.md', 'llms.txt', 'dist/tokens.css', 'dist/kit.css', 'dist/catalog.html', 'themes/mine.kallopis.json', 'components/button/button.css', 'lib/package.mjs', 'scripts/check.mjs']) {
			expect(fs.existsSync(path.join(root, required)), required).toBe(true);
		}
		const { errors, kit } = runCheck(root);
		expect(errors).toEqual([]);
		expect(kit.components.length).toBeGreaterThanOrEqual(50);

		const exported = strFromU8(files['mine-kit/themes/mine.kallopis.json']!);
		resetAll();
		selectTheme('kallopis-dark');
		expect(getResolved().get('color.brand')?.css).not.toBe('#ff0066');
		expect(importPackage(exported).ok).toBe(true);
		expect(getResolved().get('color.brand')?.css).toBe('#ff0066');
		expect(getResolved().get('components.button.radius')?.css).toBe('0px');
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
});
