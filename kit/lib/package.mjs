// Kallopis 設計包核心：解析、驗證、別名解析、推導與輸出 CSS。
// 零相依 ESM，Node 與瀏覽器共用；不讀檔案系統，schema 與基準 token 由呼叫端傳入。
//
// 驗證順序固定：format／version → JSON Schema 與 token 樹結構 → 路徑與型別 → 值 → 別名。
// 任一階段失敗即回傳錯誤清單，不丟例外、不回傳部分結果。

export const PACKAGE_FORMAT = 'kallopis.design-package';
export const PACKAGE_VERSION = 1;
export const CSS_PREFIX = '--klp-';
const EXT_KEY = 'dev.kallopis';
const COMPONENTS = 'components';
const ALIAS = /^\{([^{}]+)\}$/;
const TOKEN_KEYS = new Set(['$type', '$value', '$description', '$extensions']);
const TYPES = new Set(['color', 'dimension', 'number', 'fontFamily', 'fontWeight', 'duration', 'cubicBezier', 'shadow']);
const FONT_WEIGHTS = {
	thin: 100, hairline: 100, 'extra-light': 200, 'ultra-light': 200, light: 300,
	normal: 400, regular: 400, book: 400, medium: 500, 'semi-bold': 600, 'demi-bold': 600,
	bold: 700, 'extra-bold': 800, 'ultra-bold': 800, black: 900, heavy: 900,
	'extra-black': 950, 'ultra-black': 950,
};
const GENERIC_FONTS = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong']);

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
	if (Array.isArray(value) && schema.items) {
		value.forEach((item, index) => errors.push(...validateSchema(item, schema.items, root, `${at}[${index}]`)));
	}
	if (isPlainObject(value)) {
		for (const key of schema.required ?? []) {
			if (!(key in value)) errors.push({ path: join(at, key), code: 'schema', message: '缺少必要欄位' });
		}
		for (const [key, child] of Object.entries(value)) {
			const childSchema = schema.properties?.[key];
			if (childSchema) errors.push(...validateSchema(child, childSchema, root, join(at, key)));
			else if (schema.additionalProperties === false) errors.push({ path: join(at, key), code: 'schema', message: '不允許的欄位' });
			else if (isPlainObject(schema.additionalProperties)) errors.push(...validateSchema(child, schema.additionalProperties, root, join(at, key)));
		}
	}
	return errors;
}

function matchesType(value, type) {
	switch (type) {
		case 'object': return isPlainObject(value);
		case 'array': return Array.isArray(value);
		case 'string': return typeof value === 'string';
		case 'number': return typeof value === 'number' && Number.isFinite(value);
		case 'integer': return Number.isInteger(value);
		case 'boolean': return typeof value === 'boolean';
		default: return false;
	}
}

// ---------- token 樹 ----------

// 走訪 DTCG token 樹，回傳 { tokens: Map<path, node>, errors }。
// prefix 為路徑前綴（components 樹使用 "components"）。
export function flattenTree(tree, prefix = '', inheritedType) {
	const tokens = new Map();
	const errors = [];
	walk(tree, prefix, inheritedType);
	return { tokens, errors };

	function walk(node, path, groupType) {
		if (!isPlainObject(node)) {
			errors.push({ path, code: 'schema', message: 'token 樹的節點必須是物件' });
			return;
		}
		const type = node.$type ?? groupType;
		if ('$value' in node) {
			for (const key of Object.keys(node)) {
				if (!TOKEN_KEYS.has(key)) errors.push({ path: join(path, key), code: 'schema', message: 'token 不可同時是群組，或含有未知的 $ 欄位' });
			}
			tokens.set(path, { ...node, $type: type });
			return;
		}
		for (const [key, child] of Object.entries(node)) {
			if (key.startsWith('$')) {
				if (key !== '$type' && key !== '$description' && key !== '$extensions') errors.push({ path: join(path, key), code: 'schema', message: '群組不允許此 $ 欄位' });
				continue;
			}
			if (/[.{}]/.test(key) || key === '') {
				errors.push({ path: join(path, key), code: 'schema', message: 'token 名稱不可為空，也不可包含 . { }' });
				continue;
			}
			walk(child, join(path, key), type);
		}
	}
}

// 載入基準 token：檢查結構、型別與 CSS 變數名稱不衝突。基準有誤時直接丟例外（屬於本庫的錯）。
export function loadBase(baseTree) {
	const { tokens, errors } = flattenTree(baseTree);
	const names = new Map();
	for (const [path, node] of tokens) {
		if (!TYPES.has(node.$type)) errors.push({ path, code: 'type', message: `基準 token 缺少或使用不支援的 $type：${node.$type}` });
		const name = cssVarName(path);
		if (names.has(name)) errors.push({ path, code: 'schema', message: `CSS 變數名稱與 ${names.get(name)} 衝突：${name}` });
		names.set(name, path);
	}
	if (errors.length) throw new Error(`基準 token 不合法：\n${errors.map(formatError).join('\n')}`);
	return tokens;
}

// ---------- 解析設計包 ----------

// context：{ schema, base }，base 為 loadBase() 的結果或原始基準 token 樹。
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
	if (data.version !== PACKAGE_VERSION) return fail([{ path: 'version', code: 'version', message: `不支援的版本 ${JSON.stringify(data.version)}，目前只接受 ${PACKAGE_VERSION}` }]);

	// 2. JSON Schema 與 token 樹結構
	const schemaErrors = validateSchema(data, context.schema);
	const tokenTree = isPlainObject(data.tokens) ? flattenTree(data.tokens) : { tokens: new Map(), errors: [] };
	const componentTree = isPlainObject(data.components) ? flattenTree(data.components, COMPONENTS) : { tokens: new Map(), errors: [] };
	const structureErrors = [...schemaErrors, ...prefixPaths(tokenTree.errors, 'tokens'), ...prefixPaths(componentTree.errors, '')];
	if (structureErrors.length) return fail(structureErrors);

	// 3–5. 路徑、型別、值與別名
	const base = context.base instanceof Map ? context.base : loadBase(context.base);
	const overrides = new Map([...tokenTree.tokens, ...componentTree.tokens]);
	const result = resolveInternal(base, overrides, data.base);
	if (result.errors.length) return fail(result.errors);
	return { ok: true, package: data, tokens: result.tokens };
}

// 解析已通過驗證的設計包，回傳 Map<path, entry>。輸入不合法時丟例外。
export function resolveTokens(pkg, context) {
	const parsed = parsePackage(pkg, context);
	if (!parsed.ok) throw new Error(`設計包不合法：\n${parsed.errors.map(formatError).join('\n')}`);
	return parsed.tokens;
}

function resolveInternal(base, overrides, mode) {
	const errors = [];
	const effective = new Map();
	for (const [path, node] of base) {
		const modeValue = mode === 'dark' ? node.$extensions?.[EXT_KEY]?.dark : undefined;
		effective.set(path, { type: node.$type, value: modeValue ?? node.$value, description: node.$description ?? '', overridden: false });
	}
	for (const [path, node] of overrides) {
		const target = effective.get(path);
		if (!target) {
			errors.push({ path, code: 'unknown-token', message: '基準中沒有這個 token' });
			continue;
		}
		if (node.$type !== undefined && node.$type !== target.type) {
			errors.push({ path, code: 'type-mismatch', message: `$type 必須是 ${target.type}，收到 ${node.$type}` });
			continue;
		}
		effective.set(path, { ...target, value: node.$value, overridden: true });
	}
	for (const [path, entry] of effective) {
		if (aliasTarget(entry.value) !== null) continue;
		const message = checkValue(entry.type, entry.value);
		if (message) errors.push({ path, code: 'value', message });
	}
	if (errors.length) return { errors, tokens: new Map() };

	const tokens = new Map();
	for (const [path, entry] of effective) {
		const chain = [path];
		let current = entry;
		let failed = false;
		while (aliasTarget(current.value) !== null) {
			const next = aliasTarget(current.value);
			if (chain.includes(next)) {
				errors.push({ path, code: 'alias-cycle', message: `別名形成循環：${[...chain, next].join(' → ')}` });
				failed = true;
				break;
			}
			const target = effective.get(next);
			if (!target) {
				errors.push({ path, code: 'alias-missing', message: `別名指向不存在的 token：{${next}}` });
				failed = true;
				break;
			}
			if (target.type !== entry.type) {
				errors.push({ path, code: 'alias-type', message: `別名型別不符：${entry.type} 不能指向 ${target.type} 的 {${next}}` });
				failed = true;
				break;
			}
			chain.push(next);
			current = target;
		}
		if (failed) continue;
		const alias = aliasTarget(entry.value);
		tokens.set(path, {
			path,
			type: entry.type,
			cssVar: cssVarName(path),
			value: entry.value,
			aliasOf: alias,
			resolved: current.value,
			css: alias !== null ? `var(${cssVarName(alias)})` : valueToCss(entry.type, entry.value),
			description: entry.description,
			overridden: entry.overridden,
		});
	}
	return { errors, tokens: errors.length ? new Map() : tokens };
}

// ---------- 輸出 ----------

export function toCss(tokens, selector = ':root') {
	const lines = [...tokens.values()].map((entry) => `\t${entry.cssVar}: ${entry.css};`);
	return `${selector} {\n${lines.join('\n')}\n}\n`;
}

// 路徑轉 CSS 變數：color.surfaceMuted → --klp-color-surface-muted；components.button.paddingX → --klp-button-padding-x
export function cssVarName(path) {
	const segments = path.split('.');
	if (segments[0] === COMPONENTS) segments.shift();
	return CSS_PREFIX + segments.map(kebab).join('-');
}

function kebab(segment) {
	return segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function valueToCss(type, value) {
	switch (type) {
		case 'color': return colorToHex(value);
		case 'dimension':
		case 'duration': return `${value.value}${value.unit}`;
		case 'number': return String(value);
		case 'fontWeight': return String(typeof value === 'string' ? FONT_WEIGHTS[value] : value);
		case 'fontFamily': return (Array.isArray(value) ? value : [value]).map(quoteFont).join(', ');
		case 'cubicBezier': return `cubic-bezier(${value.join(', ')})`;
		case 'shadow': return (Array.isArray(value) ? value : [value]).map(shadowToCss).join(', ');
		default: throw new Error(`不支援的型別：${type}`);
	}
}

function shadowToCss(layer) {
	const parts = [layer.offsetX, layer.offsetY, layer.blur, layer.spread].map((d) => `${d.value}${d.unit}`);
	return `${layer.inset ? 'inset ' : ''}${parts.join(' ')} ${colorToHex(layer.color)}`;
}

function quoteFont(name) {
	return GENERIC_FONTS.has(name) ? name : `"${name.replace(/"/g, '\\"')}"`;
}

function colorToHex(value) {
	if (typeof value === 'string') {
		const hex = value.toLowerCase();
		return hex.length === 9 && hex.endsWith('ff') ? hex.slice(0, 7) : hex;
	}
	const channels = value.components.map((c) => Math.round(c * 255));
	const alpha = value.alpha ?? 1;
	const parts = alpha < 1 ? [...channels, Math.round(alpha * 255)] : channels;
	return `#${parts.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}

// ---------- 值檢查 ----------

function checkValue(type, value) {
	switch (type) {
		case 'color':
			if (typeof value === 'string') return /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value) ? null : '色彩字串必須是 #rrggbb 或 #rrggbbaa';
			if (!isPlainObject(value)) return '色彩必須是 DTCG 色彩物件或 #rrggbb 字串';
			if (value.colorSpace !== 'srgb') return 'v1 只支援 colorSpace "srgb"';
			if (!Array.isArray(value.components) || value.components.length !== 3 || !value.components.every((c) => typeof c === 'number' && c >= 0 && c <= 1)) return 'components 必須是三個 0–1 的數字';
			if (value.alpha !== undefined && !(typeof value.alpha === 'number' && value.alpha >= 0 && value.alpha <= 1)) return 'alpha 必須是 0–1 的數字';
			return null;
		case 'dimension':
			return isPlainObject(value) && typeof value.value === 'number' && Number.isFinite(value.value) && (value.unit === 'px' || value.unit === 'rem') ? null : '尺寸必須是 { value: 數字, unit: "px" | "rem" }';
		case 'duration':
			return isPlainObject(value) && typeof value.value === 'number' && value.value >= 0 && (value.unit === 'ms' || value.unit === 's') ? null : '時間必須是 { value: 非負數字, unit: "ms" | "s" }';
		case 'number':
			return typeof value === 'number' && Number.isFinite(value) ? null : '必須是數字';
		case 'fontWeight':
			if (typeof value === 'number') return value >= 1 && value <= 1000 ? null : '字重必須介於 1–1000';
			return typeof value === 'string' && value in FONT_WEIGHTS ? null : '字重必須是 1–1000 的數字或 DTCG 字重關鍵字';
		case 'fontFamily':
			if (typeof value === 'string') return value.trim() ? null : '字型名稱不可為空';
			return Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === 'string' && v.trim()) ? null : '字型必須是字串或非空字串陣列';
		case 'cubicBezier':
			return Array.isArray(value) && value.length === 4 && value.every((v) => typeof v === 'number' && Number.isFinite(v)) && value[0] >= 0 && value[0] <= 1 && value[2] >= 0 && value[2] <= 1 ? null : '貝茲曲線必須是 [x1, y1, x2, y2]，x 介於 0–1';
		case 'shadow': {
			const layers = Array.isArray(value) ? value : [value];
			if (!layers.length) return '陰影至少要有一層';
			for (const layer of layers) {
				if (!isPlainObject(layer)) return '陰影每一層必須是物件';
				const colorError = checkValue('color', layer.color);
				if (colorError) return `陰影色彩：${colorError}（v1 不支援在陰影內使用別名）`;
				for (const key of ['offsetX', 'offsetY', 'blur', 'spread']) {
					if (checkValue('dimension', layer[key])) return `陰影的 ${key} 必須是 { value, unit: "px" | "rem" }`;
				}
				if (layer.blur.value < 0) return '陰影的 blur 不可為負';
				if (layer.inset !== undefined && typeof layer.inset !== 'boolean') return '陰影的 inset 必須是布林值';
			}
			return null;
		}
		default:
			return `不支援的型別：${type}`;
	}
}

// ---------- 工具 ----------

function aliasTarget(value) {
	if (typeof value !== 'string') return null;
	const match = ALIAS.exec(value);
	return match ? match[1] : null;
}

function isPlainObject(value) {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function join(base, key) {
	return base ? `${base}.${key}` : key;
}

function prefixPaths(errors, prefix) {
	return prefix ? errors.map((e) => ({ ...e, path: join(prefix, e.path) })) : errors;
}

function fail(errors) {
	return { ok: false, errors };
}

export function formatError(error) {
	return `${error.path || '(根)'}：${error.message}`;
}
