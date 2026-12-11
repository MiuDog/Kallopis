// HK-02／HK-03 檢查器的正反案例：真實 kit 必須通過；刻意放入的各種違規都必須被抓到。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkComponent, checkKit, renderTemplate } from '../lib/contract.mjs';
import { loadBase } from '../lib/package.mjs';
import { readKit } from '../scripts/kit-files.mjs';
import { runCheck } from '../scripts/check.mjs';

const kit = readKit();
const registry = new Map(kit.components.map((c) => [c.id, c.contract]));
const button = kit.components.find((c) => c.id === 'button');

function check(css, patch = {}, id = 'button') {
	const original = kit.components.find((c) => c.id === id);
	const contract = structuredClone(original.contract);
	Object.assign(contract, patch);
	return checkComponent({ id, css, contract }, { base: kit.base, schema: kit.contractSchema, registry }).errors.map((e) => e.code);
}

test('真實 kit 通過全部檢查', () => {
	const { errors } = runCheck();
	assert.deepEqual(errors, []);
});

test('每個元件都有 CSS 與規格兩個檔案，且數量與 catalog 一致', () => {
	assert.ok(kit.components.length >= 50);
	for (const c of kit.components) {
		assert.ok(c.css.length > 0, `${c.id} 缺 CSS`);
		assert.equal(c.contract.id, c.id);
	}
});

test('原樣的 button 通過', () => {
	assert.deepEqual(check(button.css), []);
});

test('寫死色碼會失敗', () => {
	assert.ok(check(button.css + '\n.klp-button { color: #ff0000; }').includes('css-literal-color'));
	assert.ok(check(button.css + '\n.klp-button { color: rgb(0 0 0); }').includes('css-literal-color'));
	assert.ok(check(button.css + '\n.klp-button { color: red; }').includes('css-literal-color'));
});

test('寫死尺寸或時間會失敗，fallback 內的字面值也會被抓到', () => {
	assert.ok(check(button.css + '\n.klp-button { padding: 12px; }').includes('css-literal-size'));
	assert.ok(check(button.css + '\n.klp-button { transition: color 200ms; }').includes('css-literal-size'));
	assert.ok(check(button.css + '\n.klp-button { margin: var(--klp-space-2, 9px); }').includes('css-literal-size'));
});

test('允許的寫法不會誤判', () => {
	assert.deepEqual(check(button.css + '\n.klp-button { width: 100%; opacity: 0.5; max-height: 60dvh; transform: rotate(90deg); }'), []);
});

test('CSS 使用未登記的 class 會失敗', () => {
	assert.ok(check(button.css + '\n.klp-button__glow { color: inherit; }').includes('css-unregistered-class'));
});

test('範例使用未登記的 class 會失敗', () => {
	const examples = [...button.contract.examples, { id: 'bad', title: '錯', html: '<button class="klp-button klp-button--huge">x</button>' }];
	assert.ok(check(button.css, { examples }).includes('html-unregistered-class'));
});

test('範例不可含 script 或事件屬性', () => {
	const examples = [{ id: 'bad', title: '錯', html: '<button class="klp-button" onclick="alert(1)">x</button>' }];
	assert.ok(check(button.css, { examples }).includes('html-script'));
});

test('引用不存在的 token 或未定義的區域變數會失敗', () => {
	assert.ok(check(button.css + '\n.klp-button { color: var(--klp-color-nope); }').includes('css-unknown-token'));
	assert.ok(check(button.css + '\n.klp-button { color: var(--_nope); }').includes('css-unknown-local'));
});

test('元件 CSS 不可重新定義公開 token', () => {
	assert.ok(check(button.css + '\n.klp-button { --klp-color-text: var(--klp-color-brand); }').includes('css-redefine-token'));
});

test('規格的 tokens 欄位與 CSS 不同步會失敗', () => {
	assert.ok(check(button.css, { tokens: [] }).includes('contract-tokens'));
});

test('規格不合法會失敗', () => {
	assert.ok(check(button.css, { category: 'misc' }).includes('contract-schema'));
	assert.ok(check(button.css, { template: '<b>{{nope}}</b>' }).includes('template-prop'));
	assert.ok(check(button.css, { params: ['components.button.glow'] }).includes('contract-param'));
});

test('沒有被引用、也不屬於基礎類別的 token 會失敗', () => {
	const tree = structuredClone(kit.baseTree);
	tree.opacity.unused = { $type: 'number', $value: 0.4 };
	tree.space.unusedSpace = { $type: 'dimension', $value: { value: 3, unit: 'px' } };
	const base = loadBase(tree);
	const { errors } = checkKit(kit.components, { base, schema: kit.contractSchema });
	const flagged = errors.filter((e) => e.code === 'token-unreferenced').map((e) => e.message);
	assert.equal(flagged.length, 1, JSON.stringify(flagged));
	assert.match(flagged[0], /opacity\.unused/);
});

test('範本渲染會跳脫字串、只輸出規格內的片段', () => {
	const html = renderTemplate(button.contract, { label: '<img src=x onerror=alert(1)>', tone: 'primary', disabled: true });
	assert.match(html, /&lt;img/);
	assert.match(html, /klp-button--primary/);
	assert.match(html, / disabled/);
	assert.doesNotMatch(renderTemplate(button.contract, { tone: 'evil" onclick="x' }), /onclick/);
});
