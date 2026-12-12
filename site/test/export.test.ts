// 匯出：設計包與主題 CSS 含修改；離線 catalog 內嵌整套 CSS 且無外部資源；zip 內的 master-ui 檔與 kit 鎖定的發行版逐檔相同，設計包可匯回。
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { beforeEach, expect, test } from 'vitest';
import { catalogHtml, kitZip, packageJson, tokensCss } from '../src/export/bundle';
import { getPackage, importPackage, reloadForTest, selectTheme, setComponentProperty, setMeta, setToken } from '../src/theme/store';

const lock = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../kit/vendor/master-ui.lock.json'), 'utf8')) as { files: Record<string, string> };

beforeEach(() => {
	localStorage.clear();
	reloadForTest();
	selectTheme('paper');
	setMeta({ id: 'mine', name: '我的主題' });
	setToken('--color-brand', '#0066ff');
	setComponentProperty('button', '--btn-height', '3rem');
});

test('設計包與主題 CSS 含有修改', () => {
	const file = packageJson(getPackage());
	expect(file.filename).toBe('mine.kallopis.json');
	expect(JSON.parse(file.data as string)).toMatchObject({ version: 3, tokens: { '--color-brand': '#0066ff' } });
	const css = tokensCss(getPackage());
	expect(css).toContain('master-ui/dist/themes/paper.css');
	expect(css).toContain('--color-brand: #0066ff;');
	expect(css).toContain('--btn-height: 3rem;');
});

test('不合法的設計包無法匯出', () => {
	expect(() => packageJson({ ...getPackage(), id: 'Not Valid' })).toThrow();
});

test('離線 catalog 內嵌基準 CSS、修改與全部元件，沒有外部資源', async () => {
	const html = await catalogHtml(getPackage());
	expect(html).toContain('--color-brand: #0066ff;');
	expect(html).toContain('paper theme');
	expect(html).toContain('id="button"');
	expect(html).toContain('break-inside: avoid');
	expect(html).not.toMatch(/<link\b|<script\b[^>]*src=|url\(\s*['"]?https?:/);
});

test('zip 含原樣的 master-ui 檔與主題，設計包可匯回', async () => {
	const zip = await kitZip(getPackage());
	expect(zip.filename).toBe('mine-kit.zip');
	const files = unzipSync(zip.data as Uint8Array);
	for (const required of ['index.html', 'README.md', 'catalog.html', 'AGENTS.md', 'theme/mine.css', 'theme/mine.kallopis.json', 'master-ui/LICENSE', 'master-ui/dist/standalone.css', 'master-ui/dist/themes/paper.css', 'master-ui/behaviors/index.js', 'schemas/design-package.v3.json']) {
		expect(files[`mine-kit/${required}`], required).toBeDefined();
	}
	// master-ui 檔必須與鎖定的發行版逐位元組相同
	const vendored = Object.keys(files).filter((name) => name.startsWith('mine-kit/master-ui/'));
	expect(vendored.length).toBeGreaterThan(50);
	for (const name of vendored) {
		const rel = name.slice('mine-kit/master-ui/'.length);
		expect(crypto.createHash('sha256').update(files[name]!).digest('hex'), rel).toBe(lock.files[rel]);
	}

	// 風格字型：範例頁從 Google Fonts 載入，README 列出每個字型的開放授權
	const index = strFromU8(files['mine-kit/index.html']!);
	expect(index).toContain('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans');
	expect(strFromU8(files['mine-kit/README.md']!)).toMatch(/- Instrument Sans：OFL-1\.1/);
	expect(strFromU8(files['mine-kit/theme/mine.css']!)).toContain('--font-sans: "Instrument Sans"');

	const exported = strFromU8(files['mine-kit/theme/mine.kallopis.json']!);
	selectTheme('moonstone');
	expect(getPackage().tokens).toEqual({});
	expect(importPackage(exported).ok).toBe(true);
	expect(getPackage()).toMatchObject({ id: 'mine', base: 'paper', tokens: { '--color-brand': '#0066ff' }, components: { button: { '--btn-height': '3rem' } } });
});
