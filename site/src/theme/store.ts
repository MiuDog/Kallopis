// 編輯狀態的唯一擁有者：目前的設計包（v2，只記和基準不同的值）。
// 每次修改都先交給 kit 的 parsePackage 驗證，合法才採用；不合法時保留上一個合法狀態並回傳錯誤。
// 套用：<link> 載入 master-ui 的基準 CSS（Moonstone 或 Paper），<style> 寫入 toCss 輸出，外框與預覽一起換膚。
import { useSyncExternalStore } from 'react';
import { parsePackage, toCss, formatError } from '../../../kit/lib/package.mjs';
import { context, themes, DEFAULT_THEME_ID, type Base, type DesignPackage, type Scheme } from '../kit';
import moonstoneUrl from '../../../kit/vendor/master-ui/dist/standalone.css?url';
import paperUrl from '../../../kit/vendor/master-ui/dist/themes/paper.css?url';

export const STORAGE_KEY = 'kallopis.studio.v2';
export const BASE_URLS: Record<Base, string> = { moonstone: moonstoneUrl, paper: paperUrl };

export type Result = { ok: true } | { ok: false; errors: string[] };
type Parsed = { ok: true; base: Base; scheme: Scheme; tokens: Map<string, string>; components: Map<string, Map<string, string>> } | { ok: false; errors: string[] };

const listeners = new Set<() => void>();
let pkg: DesignPackage = load();

function builtin(id = DEFAULT_THEME_ID): DesignPackage {
	return structuredClone(themes.find((t) => t.id === id) ?? themes[0]!);
}

// kit 的 parsePackage 包一層型別，錯誤轉成可顯示的文字
export function parse(input: unknown): Parsed {
	const parsed = parsePackage(input, context) as { ok: boolean; errors?: unknown[] } & Record<string, unknown>;
	if (parsed.ok) return parsed as unknown as Parsed;
	return { ok: false, errors: (parsed.errors ?? []).map((e) => formatError(e) as string) };
}

// 讀 localStorage；內容無法解析或不合法時捨棄，回到預設主題
// 公開站台的「在 Studio 編輯」會帶 ?style=<id>：載入該內建風格後移除參數，重新整理時不會再覆蓋編輯
function requestedStyle(): DesignPackage | null {
	if (typeof location === 'undefined') return null;
	const id = new URLSearchParams(location.search).get('style');
	if (!id) return null;
	history.replaceState(null, '', location.pathname + location.hash);
	return themes.some((t) => t.id === id) ? builtin(id) : null;
}

function load(): DesignPackage {
	const requested = requestedStyle();
	if (requested) {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(requested));
		} catch {
			// 儲存空間不足或被停用時只保留在記憶體
		}
		return requested;
	}
	try {
		const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
		if (raw) {
			const saved = JSON.parse(raw) as DesignPackage;
			if (parse(saved).ok) return saved;
		}
	} catch {
		// 損壞的儲存內容直接捨棄
	}
	return builtin();
}

function commit(next: DesignPackage): Result {
	const parsed = parse(next);
	if (!parsed.ok) return parsed;
	pkg = next;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(pkg));
	} catch {
		// 儲存空間不足或被停用時只保留在記憶體
	}
	apply();
	for (const listener of listeners) listener();
	return { ok: true };
}

const edit = (change: (draft: DesignPackage) => void): Result => {
	const draft = structuredClone(pkg);
	change(draft);
	return commit(draft);
};

export const getPackage = () => pkg;

// value 為 null 表示回到基準值
export function setToken(name: string, value: string | null): Result {
	return edit((d) => {
		if (value === null) delete d.tokens[name];
		else d.tokens[name] = value;
	});
}

export function setComponentProperty(component: string, name: string, value: string | null): Result {
	return edit((d) => {
		const props = { ...(d.components?.[component] ?? {}) };
		if (value === null) delete props[name];
		else props[name] = value;
		const components = { ...(d.components ?? {}) };
		if (Object.keys(props).length) components[component] = props;
		else delete components[component];
		if (Object.keys(components).length) d.components = components;
		else delete d.components;
	});
}

export function setMeta(meta: Partial<Pick<DesignPackage, 'id' | 'name' | 'description' | 'author' | 'base' | 'scheme'>>): Result {
	return edit((d) => Object.assign(d, meta));
}

export function selectTheme(id: string): Result {
	return commit(builtin(id));
}

export function resetAll(): Result {
	return edit((d) => {
		d.tokens = {};
		delete d.components;
	});
}

// 匯入：JSON 文字或物件；不合法時不改變目前狀態
export function importPackage(input: string | unknown): Result {
	let data = input;
	if (typeof input === 'string') {
		try {
			data = JSON.parse(input);
		} catch (error) {
			return { ok: false, errors: [`不是合法的 JSON：${(error as Error).message}`] };
		}
	}
	return commit(data as DesignPackage);
}

// 試算單一值是否合法（不改變狀態），讓輸入框在提交前就能顯示錯誤
export function tryToken(name: string, value: string): Result {
	const parsed = parse({ ...pkg, tokens: { ...pkg.tokens, [name]: value } });
	return parsed.ok ? { ok: true } : parsed;
}

export function themeCss(target: DesignPackage = pkg, selector = ':root'): string {
	const parsed = parse(target);
	if (!parsed.ok) throw new Error(parsed.errors.join('；'));
	return toCss(parsed, context, selector) as string;
}

export function modifiedCount(target: DesignPackage = pkg) {
	return Object.keys(target.tokens).length + Object.values(target.components ?? {}).reduce((n, p) => n + Object.keys(p).length, 0);
}

export function apply() {
	if (typeof document === 'undefined') return;
	let link = document.getElementById('master-ui') as HTMLLinkElement | null;
	if (!link) {
		link = document.createElement('link');
		link.id = 'master-ui';
		link.rel = 'stylesheet';
		document.head.prepend(link);
	}
	const href = BASE_URLS[pkg.base];
	if (link.getAttribute('href') !== href) link.setAttribute('href', href);
	let style = document.getElementById('studio-theme') as HTMLStyleElement | null;
	if (!style) {
		style = document.createElement('style');
		style.id = 'studio-theme';
		document.head.append(style);
	}
	style.textContent = themeCss();
}

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export function usePackage() {
	return useSyncExternalStore(subscribe, getPackage, getPackage);
}

// 測試用：重新從 localStorage 載入
export function reloadForTest() {
	pkg = load();
}
