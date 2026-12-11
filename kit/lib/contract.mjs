// Kallopis 元件規格：驗證、範本渲染，以及 HK-02／HK-03 檢查規則。
// 零相依 ESM，Node 與瀏覽器共用；檔案內容由呼叫端傳入。
import { cssVarName, validateSchema } from './package.mjs';

// 不需被元件引用也可保留的基礎類別（HK-03）：色彩、字型、圓角、間距、動態
export const BASE_GROUPS = new Set(['color', 'font', 'radius', 'space', 'duration', 'easing']);
const NAMED_COLORS = new Set(['black', 'white', 'red', 'green', 'blue', 'gray', 'grey', 'silver', 'yellow', 'orange', 'purple', 'pink', 'brown', 'navy', 'teal', 'maroon', 'olive', 'lime', 'aqua', 'fuchsia', 'cyan', 'magenta', 'gold', 'beige', 'ivory', 'indigo', 'violet', 'tomato', 'salmon', 'coral', 'crimson', 'khaki', 'lavender', 'plum', 'orchid', 'tan', 'wheat', 'linen', 'snow']);
const COLOR_FUNCTION = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const HEX_COLOR = /#[0-9a-f]{3,8}\b/i;
const ABSOLUTE_UNIT = /(^|[^\w.-])-?(\d+\.?\d*|\.\d+)(px|rem|em|pt|pc|cm|mm|in|ch|ex|ms|s)\b/i;

// ---------- 規格驗證 ----------

export function validateContract(contract, schema) {
	return validateSchema(contract, schema);
}

// ---------- 範本 ----------

// 以 props 值渲染範本：只做 {{name}} 替換。字串值一律跳脫；enum 與 boolean 只輸出規格內寫好的片段。
export function renderTemplate(contract, values = {}) {
	return contract.template.replace(/\{\{([A-Za-z][\w]*)\}\}/g, (match, name) => {
		const prop = contract.props[name];
		if (!prop) return '';
		const value = values[name] ?? prop.default;
		if (prop.type === 'string') return escapeHtml(String(value ?? ''));
		if (prop.type === 'boolean') return value ? (prop.on ?? '') : (prop.off ?? '');
		return prop.options?.[value] ?? prop.options?.[prop.default] ?? '';
	});
}

export function renderExample(contract, exampleId) {
	const snippet = [...contract.examples, ...contract.states].find((item) => item.id === exampleId);
	return snippet ? snippet.html : null;
}

export function escapeHtml(text) {
	return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// ---------- CSS 解析（只支援本庫用到的語法：規則、@media、@keyframes、@supports） ----------

export function parseCss(source) {
	const text = source.replace(/\/\*[\s\S]*?\*\//g, '');
	const rules = [];
	const keyframes = new Set();
	let index = 0;
	parseBlock(null);
	return { rules, keyframes };

	function parseBlock(atRule) {
		while (index < text.length) {
			const open = text.indexOf('{', index);
			const close = text.indexOf('}', index);
			if (close !== -1 && (open === -1 || close < open)) {
				index = close + 1;
				return;
			}
			if (open === -1) return;
			const prelude = text.slice(index, open).trim();
			index = open + 1;
			if (prelude.startsWith('@')) {
				const name = /^@([\w-]+)\s*(.*)$/s.exec(prelude);
				if (name?.[1] === 'keyframes') keyframes.add(name[2].trim());
				parseBlock(prelude);
				continue;
			}
			const end = text.indexOf('}', index);
			const body = text.slice(index, end);
			index = end + 1;
			rules.push({ selector: prelude, atRule, declarations: parseDeclarations(body) });
		}
	}
}

function parseDeclarations(body) {
	const declarations = [];
	let depth = 0;
	let start = 0;
	for (let i = 0; i <= body.length; i++) {
		const c = body[i];
		if (c === '(') depth++;
		else if (c === ')') depth--;
		else if ((c === ';' && depth === 0) || i === body.length) {
			const part = body.slice(start, i).trim();
			start = i + 1;
			if (!part) continue;
			const colon = part.indexOf(':');
			if (colon === -1) continue;
			declarations.push({ property: part.slice(0, colon).trim(), value: part.slice(colon + 1).trim() });
		}
	}
	return declarations;
}

export function selectorClasses(selector) {
	return [...selector.matchAll(/\.((?:klp|is)-[\w-]+)/g)].map((m) => m[1]);
}

export function htmlClasses(html) {
	const found = new Set();
	for (const m of html.matchAll(/\bclass\s*=\s*"([^"]*)"/g)) {
		for (const name of m[1].replace(/\{\{[^}]*\}\}/g, ' ').split(/\s+/)) if (name) found.add(name);
	}
	return found;
}

// ---------- 單一元件檢查 ----------

// base：loadBase() 回傳的 Map；registry：Map<id, contract>（用於 related 的 class 查詢）
export function checkComponent({ id, css, contract }, { base, schema, registry }) {
	const errors = [];
	const add = (code, message) => errors.push({ component: id, code, message });

	for (const e of validateContract(contract, schema)) add('contract-schema', `${e.path || '(根)'}：${e.message}`);
	if (contract.id !== id) add('contract-id', `規格 id「${contract.id}」與目錄名稱「${id}」不同`);

	const varToPath = new Map([...base.keys()].map((path) => [cssVarName(path), path]));
	const { rules } = parseCss(css);
	const localDefined = new Set();
	const referenced = new Set();
	const cssClasses = new Set();

	for (const rule of rules) {
		for (const name of selectorClasses(rule.selector)) cssClasses.add(name);
		for (const { property, value } of rule.declarations) {
			if (property.startsWith('--klp-')) add('css-redefine-token', `「${rule.selector}」不可在元件 CSS 重新定義公開 token ${property}`);
			if (property.startsWith('--_')) localDefined.add(property);
		}
	}
	for (const rule of rules) {
		checkLiterals(rule, rule.declarations);
		for (const { value } of rule.declarations) {
			for (const m of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
				const name = m[1];
				if (name.startsWith('--_')) {
					if (!localDefined.has(name)) add('css-unknown-local', `「${rule.selector}」引用未在本檔定義的區域變數 ${name}`);
				} else if (varToPath.has(name)) referenced.add(varToPath.get(name));
				else add('css-unknown-token', `「${rule.selector}」引用不存在的 token ${name}`);
			}
		}
	}

	function checkLiterals(rule, declarations) {
		for (const { property, value } of declarations) {
			// 只去掉 var( 名稱部分，保留 fallback 內容，讓 fallback 中的字面值也受檢查
			const stripped = value.replace(/var\(\s*--[\w-]+\s*,?/g, '(');
			if (HEX_COLOR.test(stripped) || COLOR_FUNCTION.test(stripped)) add('css-literal-color', `「${rule.selector}」的 ${property} 寫死色彩：${value}`);
			else if (stripped.split(/[^A-Za-z-]+/).some((word) => NAMED_COLORS.has(word.toLowerCase()))) add('css-literal-color', `「${rule.selector}」的 ${property} 使用具名色彩：${value}`);
			if (ABSOLUTE_UNIT.test(stripped)) add('css-literal-size', `「${rule.selector}」的 ${property} 寫死尺寸或時間：${value}`);
		}
	}

	const registered = new Set(Object.keys(contract.classes ?? {}));
	for (const name of registered) if (!/^(klp|is)-[a-z0-9]+(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$/.test(name)) add('class-name', `class「${name}」不符合 klp-元件[__部件][--變體] 或 is-狀態 命名`);

	const allowed = new Set(registered);
	for (const related of contract.related ?? []) {
		const other = registry?.get(related);
		if (!other) add('contract-related', `related 指向不存在的元件「${related}」`);
		else for (const name of Object.keys(other.classes ?? {})) allowed.add(name);
	}
	for (const name of cssClasses) if (!allowed.has(name)) add('css-unregistered-class', `CSS 使用未登記的 class「${name}」（需登記在本元件或 related 元件）`);
	const snippets = [{ id: 'template', html: contract.template ?? '' }, ...(contract.examples ?? []), ...(contract.states ?? [])];
	for (const snippet of snippets) {
		for (const name of htmlClasses(snippet.html)) {
			if (!allowed.has(name)) add('html-unregistered-class', `範例「${snippet.id}」使用未登記的 class「${name}」（需登記在本元件或 related 元件）`);
		}
		if (/<script\b|\son\w+\s*=/i.test(snippet.html)) add('html-script', `範例「${snippet.id}」不可包含 script 或事件屬性`);
	}
	for (const name of (contract.template ?? '').matchAll(/\{\{([A-Za-z]\w*)\}\}/g)) {
		if (!contract.props?.[name[1]]) add('template-prop', `範本使用未定義的 prop「${name[1]}」`);
	}
	for (const [name, prop] of Object.entries(contract.props ?? {})) {
		if (prop.type === 'enum' && !(prop.options && prop.default in prop.options)) add('template-prop', `enum prop「${name}」的 default 必須是 options 之一`);
	}

	for (const param of contract.params ?? []) {
		if (!base.has(param)) add('contract-param', `可調參數 ${param} 不存在於基準 token`);
		else if (!referenced.has(param)) add('contract-param', `可調參數 ${param} 未被本元件 CSS 引用`);
	}
	const expected = [...referenced].sort();
	if (JSON.stringify(expected) !== JSON.stringify(contract.tokens ?? [])) add('contract-tokens', '規格的 tokens 與 CSS 實際引用不同步；請執行 node scripts/build.mjs --sync');

	return { errors, referenced };
}

// ---------- 全庫檢查 ----------

// components：[{ id, css, contract }]
export function checkKit(components, { base, schema }) {
	const errors = [];
	const registry = new Map(components.map((c) => [c.contract?.id ?? c.id, c.contract]));
	const ids = new Set();
	const usage = new Map();
	const classOwner = new Map();
	for (const component of components) {
		if (ids.has(component.id)) errors.push({ component: component.id, code: 'duplicate-id', message: '元件 id 重複' });
		ids.add(component.id);
		const result = checkComponent(component, { base, schema, registry });
		errors.push(...result.errors);
		for (const path of result.referenced) {
			if (!usage.has(path)) usage.set(path, []);
			usage.get(path).push(component.id);
		}
		for (const name of Object.keys(component.contract?.classes ?? {})) {
			if (name.startsWith('is-')) continue;
			if (classOwner.has(name)) errors.push({ component: component.id, code: 'class-owner', message: `class「${name}」已由「${classOwner.get(name)}」登記；共用時請放進 related` });
			else classOwner.set(name, component.id);
		}
	}
	for (const path of base.keys()) {
		if (usage.has(path) || BASE_GROUPS.has(path.split('.')[0])) continue;
		errors.push({ component: '(token)', code: 'token-unreferenced', message: `公開 token ${path} 沒有被任何元件 CSS 引用，也不屬於基礎類別；請刪除或在元件中使用` });
	}
	return { errors, usage };
}

export function formatCheckError(error) {
	return `[${error.code}] ${error.component}：${error.message}`;
}
