// 編輯狀態的唯一擁有者：目前的設計包（v3：參數＋進階手改）。
// 每次修改都先交給 kit 的 parsePackage：推導 token 後在淺色與深色兩種模式檢查規則 R1～R7，字型檢查 R8，合法才採用；
// 不合法時保留上一個合法狀態，並記下被拒絕的原因（規則編號與差距）讓側欄顯示（Studio v2 規格 SV-04、SV-D3）。
// 套用：只換舞台（[data-kp-style="studio"]），網頁外框維持 Kallopis 設計（SV-09）。
import { useSyncExternalStore } from 'react';
import { parsePackage, toCss, formatError } from '../../../kit/lib/package.mjs';
import { normalizeParams, PARAMS } from '../../../kit/lib/derive.mjs';
import { baseValues, context, fontCatalog, themes, DEFAULT_THEME_ID, type DesignPackage, type FontLicense, type FontRole, type Params } from '../kit';
import { scopedThemeCss } from '../../shared/scoped-theme.js';
import { ensureFonts } from '../../shared/fonts.js';
import { FONT_ROLES } from '../../../kit/lib/fonts.mjs';
import { applyTraits, decodeTraits } from '../../shared/traits.js';

export const STORAGE_KEY = 'kallopis.studio.v3';
export const STAGE_SELECTOR = '[data-kp-style="studio"]';

export type Violation = { rule: string; mode: string; tokens: string[]; actual: string; need: string; message: string };
export type Result = { ok: true } | { ok: false; errors: string[]; rules?: Violation[] };
type Parsed = { ok: true; tokens: Map<string, string> } | { ok: false; errors: string[]; rules?: Violation[] };
export type ParamKey = keyof typeof PARAMS;
export const PARAM_SPECS = PARAMS as Record<string, { min: number; max: number; step: number; label: string; unit?: string; unitValue?: number }>;

const listeners = new Set<() => void>();
let pkg: DesignPackage = load();
// 最近一次被拒絕的修改（成功修改後清除）
let rejection: { what: string; errors: string[]; rules: Violation[] } | null = null;

function builtin(id = DEFAULT_THEME_ID): DesignPackage {
	return { ...structuredClone(themes.find((t) => t.id === id) ?? themes[0]!), scheme: 'auto' };
}

// kit 的 parsePackage 包一層型別，錯誤轉成可顯示的文字；規則違反另外保留結構化資料
export function parse(input: unknown): Parsed {
	const parsed = parsePackage(input, context) as { ok: boolean; errors?: { code: string; violation?: Violation }[] } & Record<string, unknown>;
	if (parsed.ok) return parsed as unknown as Parsed;
	const errors = parsed.errors ?? [];
	return { ok: false, errors: errors.map((e) => formatError(e) as string), rules: errors.filter((e) => e.code === 'rule').map((e) => e.violation!) };
}

// 公開站台的設計頁會帶 ?style=<id>（以及設計頁挑好的核心樣式 &traits=corners.pill,border.none）：
// 載入該內建風格、套上核心樣式後移除參數，重新整理時不會再覆蓋編輯。套上後不合法（理論上不會）就只載入風格本身
function requestedStyle(): DesignPackage | null {
	if (typeof location === 'undefined') return null;
	const query = new URLSearchParams(location.search);
	const id = query.get('style');
	if (!id) return null;
	history.replaceState(null, '', location.pathname + location.hash);
	if (!themes.some((t) => t.id === id)) return null;
	const picks = decodeTraits(query.get('traits'));
	if (!Object.keys(picks).length) return builtin(id);
	const styled = applyTraits(builtin(id), picks) as DesignPackage;
	return parse(styled).ok ? styled : builtin(id);
}

function save(target: DesignPackage = pkg) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(target));
	} catch {
		// 儲存空間不足或被停用時只保留在記憶體
	}
}

function load(): DesignPackage {
	const requested = requestedStyle();
	if (requested) {
		save(requested);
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

const notify = () => {
	for (const listener of listeners) listener();
};

// Studio 的明暗一律跟隨網頁（日夜切換）：範本或匯入檔裡固定的明暗不採用
function commit(input: DesignPackage, what = '修改'): Result {
	const next = input && typeof input === 'object' ? { ...input, scheme: 'auto' as const } : input;
	const parsed = parse(next);
	if (!parsed.ok) {
		rejection = { what, errors: parsed.errors, rules: parsed.rules ?? [] };
		notify();
		return parsed;
	}
	pkg = next;
	rejection = null;
	save();
	apply();
	notify();
	return { ok: true };
}

const edit = (change: (draft: DesignPackage) => void, what?: string): Result => {
	const draft = structuredClone(pkg);
	change(draft);
	return commit(draft, what);
};

export const getPackage = () => pkg;
export const getRejection = () => rejection;
export function clearRejection() {
	rejection = null;
	notify();
}

// 目前參數（缺漏的補上單位值）
export function currentParams(target: DesignPackage = pkg) {
	return normalizeParams(target.params ?? {}, baseValues, target.base) as Required<{ [G in keyof Params]: Required<NonNullable<Params[G]>> }>;
}

// 調一個參數；違反規則時不採用（滑桿停在最後一個合法值）
export function setParam(key: ParamKey, value: number): Result {
	const [group, name] = key.split('.') as [keyof Params, string];
	return edit((d) => {
		const params = currentParams(d) as Record<string, Record<string, number>>;
		params[group]![name] = value;
		d.params = params as Params;
	}, PARAM_SPECS[key]!.label);
}

// 換一個用途的字型；授權取自字型目錄。不在目錄、授權不符或用途不合時 R8 拒絕。
// family 為 null 表示拿掉（只有標題與數字字型可以不指定，其餘拿掉會被 R8 拒絕）
export function setFont(role: FontRole, family: string | null): Result {
	return edit((d) => {
		const fonts = { ...(d.fonts ?? {}) };
		if (family === null) delete fonts[role];
		else fonts[role] = { family, license: fontCatalog.find((f) => f.family === family)?.license ?? ('' as FontLicense) };
		d.fonts = fonts;
	}, FONT_LABELS[role]);
}

export const FONT_LABELS = Object.fromEntries(Object.entries(FONT_ROLES as Record<string, { label: string }>).map(([k, v]) => [k, v.label])) as Record<FontRole, string>;

// 進階：單一 token；value 為 null 表示回到參數推導的值
export function setToken(name: string, value: string | null): Result {
	return edit((d) => {
		if (value === null) delete d.tokens[name];
		else d.tokens[name] = value;
	}, name);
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
	}, `${component} ${name}`);
}

export function setMeta(meta: Partial<Pick<DesignPackage, 'id' | 'name' | 'description' | 'author'>>): Result {
	return edit((d) => Object.assign(d, meta), '設計包資訊');
}

export function selectTheme(id: string): Result {
	return commit(builtin(id), '切換範本');
}

// 範本：同 id 的內建風格；匯入的設計包以單位參數為範本
export function template(target: DesignPackage = pkg): DesignPackage {
	const found = themes.find((t) => t.id === target.id);
	return found ? structuredClone(found) : { ...structuredClone(target), params: {}, tokens: {}, components: undefined };
}

export function resetAll(): Result {
	const t = template();
	return commit({ ...t, id: pkg.id, name: pkg.name }, '還原');
}

// 和範本不同的參數數＋字型數＋進階手改數＋元件變數數
export function modifiedCount(target: DesignPackage = pkg) {
	const now = currentParams(target) as Record<string, Record<string, number>>;
	const base = template(target);
	const was = currentParams(base) as Record<string, Record<string, number>>;
	let n = (Object.keys(FONT_LABELS) as FontRole[]).filter((r) => (target.fonts?.[r]?.family ?? '') !== (base.fonts?.[r]?.family ?? '')).length;
	for (const key of Object.keys(PARAM_SPECS)) {
		const [g, k] = key.split('.') as [string, string];
		if (Math.abs(now[g]![k]! - was[g]![k]!) > 1e-9) n++;
	}
	return n + Object.keys(target.tokens).length + Object.values(target.components ?? {}).reduce((m, p) => m + Object.keys(p).length, 0);
}

// 匯入：JSON 文字或物件；不合法（含違反規則）時不改變目前狀態
export function importPackage(input: string | unknown): Result {
	let data = input;
	if (typeof input === 'string') {
		try {
			data = JSON.parse(input);
		} catch (error) {
			const errors = [`不是合法的 JSON：${(error as Error).message}`];
			rejection = { what: '匯入', errors, rules: [] };
			notify();
			return { ok: false, errors };
		}
	}
	return commit(data as DesignPackage, '匯入');
}

// 試算單一值是否合法（不改變狀態）
export function tryToken(name: string, value: string): Result {
	const parsed = parse({ ...pkg, tokens: { ...pkg.tokens, [name]: value } });
	return parsed.ok ? { ok: true } : parsed;
}

export function themeCss(target: DesignPackage = pkg, selector = ':root'): string {
	const parsed = parsePackage(target, context) as { ok: boolean; errors?: unknown[] };
	if (!parsed.ok) throw new Error((parsed.errors ?? []).map((e) => formatError(e)).join('；'));
	return toCss(parsed, context, selector) as string;
}

export function apply() {
	if (typeof document === 'undefined') return;
	let style = document.getElementById('studio-theme') as HTMLStyleElement | null;
	if (!style) {
		style = document.createElement('style');
		style.id = 'studio-theme';
		document.head.append(style);
	}
	style.textContent = scopedThemeCss(pkg, STAGE_SELECTOR);
	ensureFonts(pkg);
}

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export function usePackage() {
	return useSyncExternalStore(subscribe, getPackage, getPackage);
}

export function useRejection() {
	return useSyncExternalStore(subscribe, getRejection, getRejection);
}

// 測試用：重新從 localStorage 載入
export function reloadForTest() {
	pkg = load();
	rejection = null;
}
