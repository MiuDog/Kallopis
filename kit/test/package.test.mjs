// 設計包核心的正反案例：內建主題必須通過，各種不合法輸入必須被拒絕且回傳錯誤而非丟例外。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cssVarName, loadBase, parsePackage, resolveTokens, toCss } from '../lib/package.mjs';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const schema = read('../schemas/design-package.v1.json');
const base = loadBase(read('../tokens/base.tokens.json'));
const context = { schema, base };
const themeIds = ['kallopis-light', 'kallopis-dark', 'kallopis-ultra-dark', 'kallopis-transparent'];

function minimal(extra = {}) {
	return { format: 'kallopis.design-package', version: 1, id: 'test-theme', name: '測試', base: 'light', tokens: {}, ...extra };
}

function expectReject(input, code) {
	const result = parsePackage(input, context);
	assert.equal(result.ok, false, '應被拒絕');
	assert.ok(result.errors.some((e) => e.code === code), `應包含 ${code} 錯誤，實際：${JSON.stringify(result.errors)}`);
	return result.errors;
}

test('基準 token 結構合法且 CSS 變數名稱不衝突', () => {
	assert.ok(base.size > 100);
});

for (const id of themeIds) {
	test(`內建主題 ${id} 通過驗證並輸出 CSS`, () => {
		const result = parsePackage(read(`../themes/${id}.kallopis.json`), context);
		assert.equal(result.ok, true, JSON.stringify(result.errors));
		const css = toCss(result.tokens);
		assert.match(css, /--klp-color-surface: #[0-9a-f]{6,8};/);
		assert.match(css, /--klp-button-padding-x: var\(--klp-space-4\);/);
		assert.equal(result.tokens.size, base.size);
	});
}

test('深色基準使用深色預設值，覆寫值優先於基準', () => {
	const light = resolveTokens(minimal(), context);
	const dark = resolveTokens(minimal({ base: 'dark' }), context);
	assert.notEqual(light.get('color.text').css, dark.get('color.text').css);
	const custom = resolveTokens(minimal({ tokens: { color: { text: { $value: '#123456' } } } }), context);
	assert.equal(custom.get('color.text').css, '#123456');
	assert.equal(custom.get('color.text').overridden, true);
});

test('元件參數可引用公開 token，別名輸出為 var()', () => {
	const tokens = resolveTokens(minimal({ components: { button: { paddingX: { $value: '{space.6}' } } } }), context);
	const entry = tokens.get('components.button.paddingX');
	assert.equal(entry.cssVar, '--klp-button-padding-x');
	assert.equal(entry.css, 'var(--klp-space-6)');
	assert.deepEqual(entry.resolved, { value: 24, unit: 'px' });
});

test('接受 JSON 字串輸入', () => {
	assert.equal(parsePackage(JSON.stringify(minimal()), context).ok, true);
});

test('CSS 變數命名規則', () => {
	assert.equal(cssVarName('color.surfaceMuted'), '--klp-color-surface-muted');
	assert.equal(cssVarName('components.button.paddingX'), '--klp-button-padding-x');
	assert.equal(cssVarName('space.0_5'), '--klp-space-0_5');
});

test('拒絕：不是 JSON', () => {
	expectReject('{not json', 'json');
});

test('拒絕：format 錯誤', () => {
	expectReject(minimal({ format: 'pactui-theme' }), 'format');
});

test('拒絕：version 錯誤', () => {
	expectReject(minimal({ version: 2 }), 'version');
});

test('拒絕：缺少必要欄位或多出欄位', () => {
	const { name, ...withoutName } = minimal();
	expectReject(withoutName, 'schema');
	expectReject(minimal({ extra: true }), 'schema');
	expectReject(minimal({ base: 'sepia' }), 'schema');
});

test('拒絕：token 樹結構錯誤', () => {
	expectReject(minimal({ tokens: { color: { text: { $value: '#000000', child: {} } } } }), 'schema');
	expectReject(minimal({ tokens: { color: 'red' } }), 'schema');
});

test('拒絕：基準中不存在的 token', () => {
	expectReject(minimal({ tokens: { color: { txet: { $value: '#000000' } } } }), 'unknown-token');
	expectReject(minimal({ components: { button: { glow: { $value: '{space.2}' } } } }), 'unknown-token');
});

test('拒絕：$type 與基準不符', () => {
	expectReject(minimal({ tokens: { color: { text: { $type: 'dimension', $value: { value: 1, unit: 'px' } } } } }), 'type-mismatch');
});

test('拒絕：值型別錯誤', () => {
	expectReject(minimal({ tokens: { space: { 2: { $value: '8px' } } } }), 'value');
	expectReject(minimal({ tokens: { color: { text: { $value: 'red' } } } }), 'value');
	expectReject(minimal({ tokens: { color: { text: { $value: { colorSpace: 'display-p3', components: [1, 0, 0] } } } } }), 'value');
	expectReject(minimal({ tokens: { duration: { state: { $value: { value: -1, unit: 'ms' } } } } }), 'value');
});

test('拒絕：別名指向不存在的 token', () => {
	expectReject(minimal({ tokens: { color: { text: { $value: '{color.nope}' } } } }), 'alias-missing');
});

test('拒絕：別名循環', () => {
	// 基準中 color.interaction → {color.brand}；把 brand 指回 interaction 形成循環
	expectReject(minimal({ tokens: { color: { brand: { $value: '{color.interaction}' } } } }), 'alias-cycle');
});

test('拒絕：別名型別不符', () => {
	expectReject(minimal({ tokens: { color: { text: { $value: '{space.2}' } } } }), 'alias-type');
});

test('拒絕時不丟例外，resolveTokens 對不合法輸入才丟例外', () => {
	assert.doesNotThrow(() => parsePackage(null, context));
	assert.equal(parsePackage(null, context).ok, false);
	assert.throws(() => resolveTokens(minimal({ version: 9 }), context));
});
