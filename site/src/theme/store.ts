// 編輯狀態的唯一擁有者：基準設計包＋覆寫值。透過 kit 的 parsePackage 解析，再把 toCss 輸出寫進 <style>，外框與預覽一起換膚。
import { useSyncExternalStore } from 'react';
import { parsePackage, toCss, formatError, flattenTree } from '../../../kit/lib/package.mjs';
import { base, schema, themes, DEFAULT_THEME_ID, type DesignPackage } from '../kit';

export const STORAGE_KEY = 'kallopis.studio.v1';
const COMPONENTS_PREFIX = 'components.';

export type Overrides = Record<string, unknown>;
export type StudioState = { pkg: DesignPackage; overrides: Overrides };
export type ResolvedEntry = { path: string; type: string; cssVar: string; value: unknown; resolved: unknown; aliasOf: string | null; css: string; description: string; overridden: boolean };
export type Result = { ok: true } | { ok: false; errors: string[] };

const listeners = new Set<() => void>();
let state: StudioState = load();
let resolved = resolve(state) ?? resolve(defaultState())!;

function defaultState(): StudioState {
	return { pkg: themes.find((t) => t.id === DEFAULT_THEME_ID) ?? themes[0]!, overrides: {} };
}

// 讀 localStorage；內容無法解析或不合法時捨棄，回到預設主題
function load(): StudioState {
	try {
		const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
		if (raw) {
			const saved = JSON.parse(raw) as StudioState;
			if (saved && typeof saved === 'object' && saved.pkg && resolve(saved)) return { pkg: saved.pkg, overrides: saved.overrides ?? {} };
		}
	} catch {
		// 損壞的儲存內容直接捨棄
	}
	return defaultState();
}

// 把扁平覆寫值併入設計包：token 路徑放 tokens，components.* 放 components
export function toPackage(s: StudioState): DesignPackage {
	const pkg: DesignPackage = structuredClone(s.pkg);
	for (const [path, value] of Object.entries(s.overrides)) {
		const isComponent = path.startsWith(COMPONENTS_PREFIX);
		const segments = (isComponent ? path.slice(COMPONENTS_PREFIX.length) : path).split('.');
		let node = ((isComponent ? (pkg.components ??= {}) : (pkg.tokens ??= {})) as Record<string, unknown>);
		for (const segment of segments.slice(0, -1)) node = (node[segment] ??= {}) as Record<string, unknown>;
		node[segments.at(-1)!] = { $value: value };
	}
	return pkg;
}

type Parsed = { ok: true; package: DesignPackage; tokens: Map<string, ResolvedEntry> } | { ok: false; errors: string[] };

// kit 的 parsePackage 包一層型別，錯誤轉成可顯示的文字
export function parse(input: unknown): Parsed {
	const parsed = parsePackage(input, { schema, base }) as { ok: boolean; package?: DesignPackage; tokens?: Map<string, ResolvedEntry>; errors?: unknown[] };
	if (parsed.ok) return { ok: true, package: parsed.package!, tokens: parsed.tokens! };
	return { ok: false, errors: (parsed.errors ?? []).map((e) => formatError(e) as string) };
}

function resolve(s: StudioState): Map<string, ResolvedEntry> | null {
	const parsed = parse(toPackage(s));
	return parsed.ok ? parsed.tokens : null;
}

function check(s: StudioState): Result {
	const parsed = parse(toPackage(s));
	return parsed.ok ? { ok: true } : { ok: false, errors: parsed.errors };
}

function commit(next: StudioState) {
	const tokens = resolve(next);
	if (!tokens) return;
	state = next;
	resolved = tokens;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		// 儲存空間不足或被停用時只保留在記憶體
	}
	apply();
	listeners.forEach((listener) => listener());
}

export function themeCss(tokens = resolved) {
	return toCss(tokens) as string;
}

// 把目前主題寫進 <style id="klp-studio-theme">
export function apply() {
	if (typeof document === 'undefined') return;
	let style = document.getElementById('klp-studio-theme');
	if (!style) {
		style = document.createElement('style');
		style.id = 'klp-studio-theme';
		document.head.append(style);
	}
	style.textContent = themeCss();
	document.documentElement.dataset.klpBase = state.pkg.base;
}

export function getState() {
	return state;
}

export function getResolved() {
	return resolved;
}

// 切換內建主題：保留覆寫值（覆寫值對新主題不合法時一併清除）
export function selectTheme(id: string): Result {
	const pkg = themes.find((t) => t.id === id);
	if (!pkg) return { ok: false, errors: [`沒有「${id}」這個內建主題`] };
	const keep = { pkg, overrides: state.overrides };
	commit(check(keep).ok ? keep : { pkg, overrides: {} });
	return { ok: true };
}

// 修改單一值：先以同一套驗證檢查，不合法就回報錯誤，套用的仍是上一個合法值
export function setOverride(path: string, value: unknown): Result {
	const next = { pkg: state.pkg, overrides: { ...state.overrides, [path]: value } };
	const result = check(next);
	if (result.ok) commit(next);
	return result;
}

export function resetOverride(path: string) {
	const overrides = { ...state.overrides };
	delete overrides[path];
	commit({ pkg: state.pkg, overrides });
}

export function resetAll() {
	commit({ pkg: state.pkg, overrides: {} });
}

// 匯入設計包：只接受 Kallopis 格式；失敗時狀態不變
export function importPackage(input: string | unknown): Result {
	const parsed = parse(input);
	if (!parsed.ok) return { ok: false, errors: parsed.errors };
	commit({ pkg: parsed.package, overrides: {} });
	return { ok: true };
}

// 匯出用：目前編輯結果整理成一份設計包（覆寫值併入，id 與名稱可指定）
export function exportPackage(meta?: { id?: string; name?: string }): DesignPackage {
	const pkg = toPackage(state);
	if (meta?.id) pkg.id = meta.id;
	if (meta?.name) pkg.name = meta.name;
	return pkg;
}

// 設計包本身寫的值（不含覆寫）：判斷「已修改」與重設用
export function packageValues(pkg = state.pkg): Map<string, unknown> {
	const out = new Map<string, unknown>();
	const read = (tree: unknown, prefix: string) => {
		if (!tree || typeof tree !== 'object') return;
		const flat = flattenTree(tree as Record<string, unknown>, prefix) as { tokens: Map<string, { $value: unknown }> };
		for (const [p, node] of flat.tokens) out.set(p, node.$value);
	};
	read(pkg.tokens, '');
	read(pkg.components, 'components');
	return out;
}

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export function useStudio() {
	const s = useSyncExternalStore(subscribe, getState, getState);
	return { state: s, resolved: useSyncExternalStore(subscribe, getResolved, getResolved) };
}

// 測試用：重新從 localStorage 載入
export function reloadForTest() {
	state = load();
	resolved = resolve(state) ?? resolve(defaultState())!;
}
