// Kallopis 設計包核心（格式 v2）：在原樣搬入的 master-ui token 之上，解析、驗證設計包並輸出覆寫用的 CSS。
// 零相依 ESM，Node 與瀏覽器共用；不讀檔案系統，schema、token 清單與元件規格由呼叫端傳入。
//
// 設計包只寫「和基準不同的值」：token 以 master-ui 的 CSS 變數名稱為鍵、CSS 值為字串；
// 元件專屬變數以 master-ui 規格名稱分組。輸出的 CSS 不分層（unlayered），因此一定蓋過 master-ui 在 @layer 中的預設值。
//
// 驗證順序固定：JSON → format／version → JSON Schema → 未知 token、元件或變數 → 值的語法 → 變數參照。
// 任一階段失敗即回傳錯誤清單，不丟例外、不回傳部分結果。

import { derive, deriveComponents, normalizeParams, paramErrors } from './derive.mjs';
import { checkRules } from './rules.mjs';
import { fontTokens, fontViolations, fontCredits } from './fonts.mjs';

export const PACKAGE_FORMAT = 'kallopis.design-package';
export const PACKAGE_VERSION = 3;
export const BASES = ['moonstone', 'paper'];
export const SCHEMES = ['auto', 'light', 'dark'];

// ---------- 小型 JSON Schema 驗證器（只支援本庫 schema 用到的關鍵字） ----------

export function validateSchema(value, schema, root = schema, at = '') {
	const errors = [];
	if (schema.$ref) {
		const target = schema.$ref.replace(/^#\//, '').split('/').reduce((node, key) => node?.[key], root);
		if (!target) return [{ path: at, code: 'schema', message: `schema 參照不存在：${schema.$ref}` }];
		return validateSchema(value, target, root, at);
	}
	if (schema.enum && !schema.enum.some((option) => option === value)) {
		errors.push({ path: at, code: 'schema', message: `值必須是 ${schema.enum.map((v) => JSON.stringify(v)).join('、')} 之一` });
	}
	if (schema.type && !matchesType(value, schema.type)) {
		errors.push({ path: at, code: 'schema', message: `型別必須是 ${schema.type}` });
		return errors;
	}
	if (typeof value === 'string') {
		if (schema.minLength !== undefined && value.length < schema.minLength) errors.push({ path: at, code: 'schema', message: `長度至少 ${schema.minLength}` });
		if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) errors.push({ path: at, code: 'schema', message: `格式不符：${schema.pattern}` });
	}
	if (typeof value === 'number') {
		if (schema.minimum !== undefined && value < schema.minimum) errors.push({ path: at, code: 'range', message: `不可小於 ${schema.minimum}` });
		if (schema.maximum !== undefined && value > schema.maximum) errors.push({ path: at, code: 'range', message: `不可大於 ${schema.maximum}` });
	}
	if (isPlainObject(value)) {
		for (const key of schema.required ?? []) {
			if (!(key in value)) errors.push({ path: join(at, key), code: 'schema', message: '缺少必要欄位' });
		}
		for (const [key, child] of Object.entries(value)) {
			const childSchema = schema.properties?.[key];
			if (childSchema) errors.push(...validateSchema(child, childSchema, root, join(at, key)));
			else if (schema.propertyNames?.pattern && !new RegExp(schema.propertyNames.pattern, 'u').test(key)) errors.push({ path: join(at, key), code: 'schema', message: `名稱格式不符：${schema.propertyNames.pattern}` });
			else if (schema.additionalProperties === false) errors.push({ path: join(at, key), code: 'schema', message: '不允許的欄位' });
			else if (isPlainObject(schema.additionalProperties)) errors.push(...validateSchema(child, schema.additionalProperties, root, join(at, key)));
		}
	}
	return errors;
}

function matchesType(value, type) {
	switch (type) {
		case 'object': return isPlainObject(value);
		case 'string': return typeof value === 'string';
		case 'integer': return Number.isInteger(value);
		case 'number': return typeof value === 'number' && Number.isFinite(value);
		default: return false;
	}
}

// ---------- 基準 token ----------

// token 型別由名稱前綴決定，與 master-ui theme.css 的分組一致
export function tokenType(name) {
	if (name.startsWith('--color-')) return 'color';
	if (name.startsWith('--shadow-')) return 'shadow';
	if (name.startsWith('--font-family-')) return 'fontFamily';
	if (name.startsWith('--font-weight-')) return 'fontWeight';
	if (name.startsWith('--duration-')) return 'duration';
	if (name.startsWith('--easing-')) return 'easing';
	return 'dimension';
}

export const TYPE_LABELS = { color: '色彩', shadow: '陰影', fontFamily: '字型', fontWeight: '字重', dimension: '尺寸', duration: '時間', easing: '曲線' };

// 由 master-ui 的 dist/theme.json 建立基準：Map<name, { name, type, value }>；value 為 null 表示主題可選擇性設定的掛勾
export function loadBase(themeJson) {
	const base = new Map();
	for (const { name, value } of themeJson.tokens) base.set(name, { name, type: tokenType(name), value: value ?? null });
	if (base.size === 0) throw new Error('master-ui theme.json 沒有任何 token');
	return base;
}

// 從 master-ui 發行的整份 CSS（standalone.css、themes/paper.css）讀出主題 token 的實際值：
// 只取 :root 規則中、不在 @media／@supports／@container 內的宣告，後出現的覆蓋先出現的（與瀏覽器 cascade 相同）
export function readThemeValues(css) {
	const values = new Map();
	const stack = [];
	let buf = '';
	let paren = 0;
	for (let i = 0; i < css.length; i++) {
		const ch = css[i];
		if (ch === '/' && css[i + 1] === '*') {
			i = css.indexOf('*/', i + 2) + 1;
			if (i === 0) break;
			continue;
		}
		if (ch === '(') paren++;
		else if (ch === ')') paren--;
		if (paren > 0) {
			buf += ch;
			continue;
		}
		if (ch === '{') {
			stack.push(buf.trim());
			buf = '';
		} else if (ch === '}' || ch === ';') {
			const m = /^(--[\w-]+)\s*:\s*([\s\S]+)$/.exec(buf.trim());
			buf = '';
			const rule = stack[stack.length - 1] ?? '';
			if (m && /(^|,)\s*:root\b/.test(rule) && !stack.some((s) => /^@(media|supports|container)/.test(s))) values.set(m[1], m[2].trim());
			if (ch === '}') stack.pop();
		} else buf += ch;
	}
	return values;
}

// 元件專屬變數：Map<元件名稱, Map<變數, { default, description, selector }>>，selector 為該元件的 root class
export function loadComponentProperties(contracts) {
	const out = new Map();
	for (const contract of contracts) {
		if (!contract.properties?.length) continue;
		const root = contract.classes.find((c) => c.kind === 'root')?.name ?? contract.name;
		out.set(contract.name, new Map(contract.properties.map((p) => [p.name, { default: p.default ?? null, description: p.description ?? '', selector: `.${root}` }])));
	}
	return out;
}

// ---------- 解析 ----------

// context：{ schema, base: loadBase(...), components: loadComponentProperties(...) }
export function parsePackage(input, context) {
	let data = input;
	if (typeof input === 'string') {
		try {
			data = JSON.parse(input);
		} catch (error) {
			return fail([{ path: '', code: 'json', message: `不是合法的 JSON：${error.message}` }]);
		}
	}
	if (!isPlainObject(data)) return fail([{ path: '', code: 'format', message: '設計包必須是 JSON 物件' }]);

	// 1. format 與 version
	if (data.format !== PACKAGE_FORMAT) return fail([{ path: 'format', code: 'format', message: `不是 Kallopis 設計包（format 必須是 "${PACKAGE_FORMAT}"）` }]);
	if (data.version === 1) return fail([{ path: 'version', code: 'version', message: '這是舊版（v1，klp token）的設計包；目前只接受 version 3' }]);
	if (data.version === 2) return fail([{ path: 'version', code: 'version', message: '這是 v2 設計包（只有 token，沒有參數）。v3 以 params 描述主色、輔色、灰階、圓角與字級，token 只放進階手改；請在 Studio 選一個相近的內建風格重新調整，或執行 kit/scripts/fit-v3.mjs 轉換' }]);
	if (data.version !== PACKAGE_VERSION) return fail([{ path: 'version', code: 'version', message: `不支援的版本 ${JSON.stringify(data.version)}，目前只接受 ${PACKAGE_VERSION}` }]);

	// 2. JSON Schema
	const schemaErrors = validateSchema(data, context.schema);
	if (schemaErrors.length) return fail(schemaErrors);

	// 3–5. 名稱、值、參照
	const errors = [];
	const known = new Set(context.base.keys());
	for (const props of context.components.values()) for (const name of props.keys()) known.add(name);
	const tokens = new Map();
	for (const [name, value] of Object.entries(data.tokens ?? {})) {
		const entry = context.base.get(name);
		const path = `tokens.${name}`;
		if (!entry) {
			errors.push({ path, code: 'unknown-token', message: 'master-ui 沒有這個 token' });
			continue;
		}
		const problem = checkValue(entry.type, value) ?? checkReferences(value, known, name);
		if (problem) errors.push({ path, code: problem.code, message: problem.message });
		else tokens.set(name, value.trim());
	}
	const components = new Map();
	for (const [component, props] of Object.entries(data.components ?? {})) {
		const allowed = context.components.get(component);
		if (!allowed) {
			errors.push({ path: `components.${component}`, code: 'unknown-component', message: 'master-ui 沒有這個元件，或它沒有公開變數' });
			continue;
		}
		const values = new Map();
		for (const [name, value] of Object.entries(props)) {
			const path = `components.${component}.${name}`;
			if (!allowed.has(name)) {
				errors.push({ path, code: 'unknown-property', message: `${component} 沒有公開這個變數` });
				continue;
			}
			const problem = checkValue('any', value) ?? checkReferences(value, known, name);
			if (problem) errors.push({ path, code: problem.code, message: problem.message });
			else values.set(name, value.trim());
		}
		if (values.size) components.set(component, values);
	}
	errors.push(...paramErrors(data.params));
	if (errors.length) return fail(errors);

	// 6. 參數推導＋進階手改，再檢查規則 R1～R7（淺色與深色）與字型 R8（Studio v2 規格 SV-04）；任一條不符就拒絕
	const params = normalizeParams(data.params, context.baseValues, data.base);
	const manual = Object.fromEntries(tokens);
	const effective = { ...derive(params, data.base, context.baseValues), ...manual };
	const violations = checkRules(effective, data.base, context.baseValues, { params, manual });
	// 7. 字型（R8）：只能用字型目錄裡開放授權、符合用途的字型；context 沒有字型目錄時略過
	if (context.fonts) violations.push(...fontViolations(data.fonts, context.fonts));
	if (violations.length) return fail(violations.map((v) => ({ path: v.rule, code: 'rule', message: v.message, violation: v })));
	// 元件變數：間距參數推導的值在前，進階手改的同名變數蓋過它
	const effectiveComponents = new Map();
	for (const [component, props] of Object.entries(deriveComponents(params))) if (context.components.has(component)) effectiveComponents.set(component, new Map(Object.entries(props)));
	for (const [component, values] of components) effectiveComponents.set(component, new Map([...(effectiveComponents.get(component) ?? []), ...values]));
	return { ok: true, package: data, base: data.base, scheme: data.scheme ?? 'auto', params, manual: tokens, tokens: new Map(Object.entries(effective)), components: effectiveComponents, manualComponents: components, fonts: data.fonts ?? null };
}

// 值的語法檢查：不執行瀏覽器，只擋明顯錯誤與會跳出宣告的字元
function checkValue(type, value) {
	if (typeof value !== 'string' || value.trim() === '') return { code: 'value', message: '值必須是非空字串' };
	const v = value.trim();
	if (/[;{}<>]/.test(v) || /!important/i.test(v)) return { code: 'value', message: '值不可包含 ; { } < > 或 !important' };
	let depth = 0;
	for (const ch of v) {
		if (ch === '(') depth++;
		else if (ch === ')' && --depth < 0) break;
	}
	if (depth !== 0) return { code: 'value', message: '括號不成對' };
	const usesVar = /^(var|calc|min|max|clamp|light-dark)\(/.test(v);
	switch (type) {
		case 'color':
			if (!usesVar && !/^(#[0-9a-f]{3,8}|(oklch|oklab|lch|lab|rgb|rgba|hsl|hsla|hwb|color|color-mix)\(|transparent$|currentcolor$|[a-z]+$)/i.test(v)) return { code: 'value', message: '不是色彩值（例如 oklch(60% .1 250)、#3366ff、light-dark(…, …)）' };
			if (/^#/.test(v) && !/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) return { code: 'value', message: 'hex 色彩長度必須是 3、4、6 或 8' };
			break;
		case 'dimension':
			if (!usesVar && !/^-?(\d+|\d*\.\d+)(px|rem|em|%)?$/.test(v)) return { code: 'value', message: '不是尺寸（例如 .625rem、10px）' };
			break;
		case 'duration':
			if (!usesVar && !/^(\d+|\d*\.\d+)(ms|s)$/.test(v)) return { code: 'value', message: '不是時間（例如 160ms、.28s）' };
			break;
		case 'fontWeight':
			if (!usesVar && !/^(\d{1,3}|normal|bold)$/.test(v)) return { code: 'value', message: '不是字重（例如 460）' };
			break;
		case 'easing':
			if (!usesVar && !/^(cubic-bezier\(|steps\(|linear|ease)/.test(v)) return { code: 'value', message: '不是時間曲線（例如 cubic-bezier(.22, 1, .36, 1)）' };
			break;
		default:
			break;
	}
	return null;
}

// var(--x) 只能指向 master-ui 的 token 或元件變數，且不可指向自己
function checkReferences(value, known, self) {
	for (const m of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
		if (m[1] === self) return { code: 'reference', message: '不可參照自己' };
		if (!known.has(m[1])) return { code: 'reference', message: `參照了不存在的變數 ${m[1]}` };
	}
	return null;
}

// ---------- 輸出 ----------

// 輸出覆寫用 CSS，依 master-ui 的 cascade layer 規則放置：
// token 放進 @layer theme（與 master-ui 主題同層、後載入者勝出）；固定明暗放進 @layer base；元件變數放進 @layer components，
// 依 master-ui README，components 層的規則一定蓋過 components.ui，包含尺寸 modifier 與 :hover 等狀態。
// 開頭重複 master-ui 的層順序宣告，因此本檔即使先於 standalone.css 載入，層的順序也不會亂。
export const LAYER_ORDER = '@layer theme, base, defaults, components, utilities;';

export function toCss(parsed, context, selector = ':root') {
	const lines = [];
	for (const [name, value] of parsed.tokens) lines.push(`\t\t${name}: ${value};`);
	// 字型：寫進 master-ui 預留的掛勾；字型檔不附在設計包裡，取得方式見各字型的網址（全部為開放授權）
	const fonts = context.fonts && parsed.fonts ? fontTokens(parsed.fonts, context.fonts, { scoped: selector !== ':root' }) : {};
	for (const [name, value] of Object.entries(fonts)) lines.push(`\t\t${name}: ${value};`);
	let css = `${LAYER_ORDER}\n`;
	if (Object.keys(fonts).length) css += `/* 字型：${fontCredits(parsed.fonts, context.fonts).map((f) => `${f.family}（${f.license}）`).join('、')} */\n`;
	// master-ui 在 @layer base 宣告 :root { color-scheme: light dark }，固定明暗必須寫在同一層、後載入才會生效
	if (parsed.scheme !== 'auto') css += `@layer base {\n\t${selector} {\n\t\tcolor-scheme: ${parsed.scheme};\n\t}\n}\n`;
	if (lines.length) css += `@layer theme {\n\t${selector} {\n${lines.join('\n')}\n\t}\n}\n`;
	const rules = [];
	for (const [component, values] of parsed.components) {
		const rootSelector = context.components.get(component).values().next().value.selector;
		const scoped = selector === ':root' ? rootSelector : `${selector} ${rootSelector}`;
		rules.push(`\t${scoped} {\n${[...values].map(([n, v]) => `\t\t${n}: ${v};`).join('\n')}\n\t}`);
	}
	if (rules.length) css += `@layer components {\n${rules.join('\n')}\n}\n`;
	return css;
}

// 某個 token 在指定基準下的值（設計包沒有覆寫時顯示用）
export function baseValue(context, name, base = 'moonstone') {
	if (base !== 'moonstone') {
		const variant = context.variants?.[base];
		if (variant?.has(name)) return variant.get(name);
	}
	return context.base.get(name)?.value ?? null;
}

// 把 light-dark(A, B) 拆成 [A, B]；不是 light-dark 時回傳 null
export function splitLightDark(value) {
	const v = value?.trim();
	if (!v?.startsWith('light-dark(') || !v.endsWith(')')) return null;
	const inner = v.slice('light-dark('.length, -1);
	let depth = 0;
	for (let i = 0; i < inner.length; i++) {
		if (inner[i] === '(') depth++;
		else if (inner[i] === ')') depth--;
		else if (inner[i] === ',' && depth === 0) return [inner.slice(0, i).trim(), inner.slice(i + 1).trim()];
	}
	return null;
}

export function formatError(error) {
	return error.path ? `[${error.code}] ${error.path}：${error.message}` : `[${error.code}] ${error.message}`;
}

function isPlainObject(value) {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function join(base, key) {
	return base ? `${base}.${key}` : key;
}

function fail(errors) {
	return { ok: false, errors };
}
