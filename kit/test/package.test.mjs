// 設計包 v3 與 master-ui 原樣搬入的正反案例：內建主題必須通過；不合法輸入必須回傳錯誤而非丟例外；改動 vendor 檔必須被抓到。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parsePackage, splitLightDark, toCss } from '../lib/package.mjs';
import { KIT_ROOT, readKit } from '../scripts/kit-files.mjs';
import { runCheck } from '../scripts/check.mjs';

const kit = readKit();
const context = kit.context;

function minimal(extra = {}) {
	return { format: 'kallopis.design-package', version: 3, id: 'test-theme', name: '測試', base: 'moonstone', params: {}, tokens: {}, ...extra };
}

function expectReject(input, code) {
	const result = parsePackage(input, context);
	assert.equal(result.ok, false, '應被拒絕');
	assert.ok(result.errors.some((e) => e.code === code), `應包含 ${code} 錯誤，實際：${JSON.stringify(result.errors)}`);
}

test('master-ui 基準：212 個 token、140 個規格、Paper 讀得到不同值', () => {
	assert.equal(context.base.size, 212);
	assert.equal(kit.contracts.length, 140);
	assert.ok(context.components.get('button').has('--btn-height'));
	assert.notEqual(context.variants.paper.get('--radius-control'), context.base.get('--radius-control').value);
});

test('kit 檢查通過（vendor 未修改、內建主題合法）', () => {
	assert.deepEqual(runCheck().errors, []);
});

for (const { file, data } of kit.themes) {
	test(`內建主題 ${file} 通過驗證`, () => {
		const result = parsePackage(data, context);
		assert.equal(result.ok, true, JSON.stringify(result.errors));
	});
}

test('覆寫 token 與元件變數輸出 CSS', () => {
	const result = parsePackage(minimal({
		scheme: 'dark',
		tokens: { '--color-brand': 'oklch(60% .2 280)', '--radius-chip': '.25rem', '--shadow-raised': 'none' },
		components: { button: { '--btn-height': '2.5rem' } },
	}), context);
	assert.equal(result.ok, true, JSON.stringify(result.errors));
	const css = toCss(result, context);
	assert.match(css, /^@layer theme, base, defaults, components, utilities;\n@layer base \{\n\t:root \{\n\t\tcolor-scheme: dark;\n\t\}\n\}\n@layer theme \{\n\t:root \{\n\t\t--color-brand: oklch\(60% \.2 280\);/);
	assert.match(css, /@layer components \{\n\t\.btn \{\n\t\t--btn-height: 2\.5rem;\n\t\}\n\}/);
	assert.match(toCss(result, context, '.preview'), /\.preview \.btn \{/);
});

test('JSON 字串輸入與 light-dark 拆解', () => {
	assert.equal(parsePackage(JSON.stringify(minimal()), context).ok, true);
	assert.deepEqual(splitLightDark('light-dark(oklch(98% 0 0 / .5), var(--color-zinc-95))'), ['oklch(98% 0 0 / .5)', 'var(--color-zinc-95)']);
	assert.equal(splitLightDark('#fff'), null);
});

test('拒絕：非 JSON、格式、舊版 v1、schema', () => {
	expectReject('{', 'json');
	expectReject({ ...minimal(), format: 'other' }, 'format');
	expectReject({ ...minimal(), version: 1 }, 'version');
	expectReject({ ...minimal(), version: 2 }, 'version');
	expectReject({ ...minimal(), version: 4 }, 'version');
	expectReject({ ...minimal(), params: undefined }, 'schema');
	expectReject(minimal({ params: { brand: { hue: 400 } } }), 'range');
	expectReject(minimal({ params: { brand: { hue: '1' } } }), 'schema');
	expectReject(minimal({ params: { glow: {} } }), 'schema');
	expectReject({ ...minimal(), id: 'Bad Id' }, 'schema');
	expectReject({ ...minimal(), base: 'light' }, 'schema');
	expectReject({ ...minimal(), extra: 1 }, 'schema');
	expectReject(minimal({ tokens: { '--color-brand': 3 } }), 'schema');
});

test('拒絕：未知 token、元件、變數', () => {
	expectReject(minimal({ tokens: { '--klp-color-accent': '#fff' } }), 'unknown-token');
	expectReject(minimal({ components: { nope: { '--x': '1px' } } }), 'unknown-component');
	expectReject(minimal({ components: { button: { '--card-padding': '1px' } } }), 'unknown-property');
});

test('拒絕：不合法的值與參照', () => {
	expectReject(minimal({ tokens: { '--color-brand': '12px' } }), 'value');
	expectReject(minimal({ tokens: { '--color-brand': '#12345' } }), 'value');
	expectReject(minimal({ tokens: { '--radius-control': 'red' } }), 'value');
	expectReject(minimal({ tokens: { '--duration-quick': '160' } }), 'value');
	expectReject(minimal({ tokens: { '--color-brand': 'red; } body { color: red' } }), 'value');
	expectReject(minimal({ tokens: { '--color-brand': 'oklch(60% .2 280' } }), 'value');
	expectReject(minimal({ tokens: { '--color-brand': 'red !important' } }), 'value');
	expectReject(minimal({ tokens: { '--color-brand': 'var(--color-nope)' } }), 'reference');
	expectReject(minimal({ tokens: { '--color-brand': 'var(--color-brand)' } }), 'reference');
});

test('改動 vendor 檔會被檢查器抓到', () => {
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-check-'));
	try {
		fs.cpSync(KIT_ROOT, tmp, { recursive: true, filter: (src) => path.relative(KIT_ROOT, src) !== 'dist' });
		fs.appendFileSync(path.join(tmp, 'vendor/master-ui/dist/standalone.css'), '\n.btn{color:red}');
		fs.writeFileSync(path.join(tmp, 'vendor/master-ui/extra.txt'), 'x');
		const { errors } = runCheck(tmp);
		assert.ok(errors.some((e) => e.startsWith('[vendor-modified]')), errors.join('\n'));
		assert.ok(errors.some((e) => e.startsWith('[vendor-extra]')), errors.join('\n'));
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
});
