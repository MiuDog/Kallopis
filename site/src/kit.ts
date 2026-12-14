// Studio 讀取 Kit 的唯一入口：master-ui 的元件規格與 token、設計包 schema 與內建設計包都從 kit/ 取得，不另存第二份。
import { loadBase, loadComponentProperties } from '../../kit/lib/package.mjs';
import { CATEGORY_LABELS, SCRIPT_LABELS, KIND_LABELS } from '../../kit/lib/catalog-html.mjs';
import contractsJson from '../../kit/vendor/master-ui/dist/contracts.json';
import themeJson from '../../kit/vendor/master-ui/dist/theme.json';
import packageSchema from '../../kit/schemas/design-package.v3.json';
import tokenList from '../../kit/dist/tokens.json';
import baseValuesJson from '../../kit/dist/base-values.json';
import fontCatalogJson from '../../kit/fonts/catalog.json';

export type ContractClass = { name: string; kind: 'root' | 'part' | 'modifier'; of?: string; exclusive?: string; elements?: string[]; description: string };
export type Contract = {
	name: string;
	title: string;
	tier: 'component' | 'layout';
	category: string;
	description: string;
	use: string;
	script: 'none' | 'optional' | 'required';
	behavior?: string;
	instead?: { when: string; use: string }[];
	composes?: string[];
	keyboard?: { keys: string; action: string }[];
	platform?: { feature: string; fallback: string }[];
	classes: ContractClass[];
	states?: { on: string; name: string; mark: string; description: string }[];
	properties?: { name: string; default: string | null; description: string }[];
	example: string;
	tokens?: string[];
};
export type TokenType = 'color' | 'shadow' | 'fontFamily' | 'fontWeight' | 'dimension' | 'duration' | 'easing';
export type TokenInfo = { name: string; type: TokenType; typeLabel: string; moonstone: string | null; paper: string | null; usedBy: string[] };
export type Base = 'moonstone' | 'paper';
// 設計參數（設計包 v3）；範圍與標籤見 kit/lib/derive.mjs 的 PARAMS
export type Params = {
	brand?: { hue?: number; chroma?: number; lightness?: number; darkLightness?: number; darkChroma?: number };
	status?: { info?: number; success?: number; warning?: number; danger?: number };
	neutral?: { hue?: number; chroma?: number; contrast?: number; light?: number; dark?: number };
	radius?: { scale?: number };
	type?: { scale?: number };
	line?: { width?: number };
	space?: { padding?: number; gap?: number };
};
export type BaseValues = Record<Base, Record<string, { raw: string; ref: boolean; light: string | null; dark: string | null }>>;
export const baseValues = baseValuesJson as unknown as BaseValues;
export type Scheme = 'auto' | 'light' | 'dark';
// 風格字型（設計包 v3 的 fonts）：每個用途一個字族，授權記在旁邊；字型目錄見 kit/fonts/catalog.json
export type FontRole = 'body' | 'title' | 'mono' | 'figures' | 'cjk';
export type FontLicense = 'OFL-1.1' | 'Apache-2.0';
export type FontChoice = { family: string; license: FontLicense };
export type Fonts = Partial<Record<FontRole, FontChoice>> & { note?: string };
export type CatalogFont = {
	family: string;
	category: 'sans' | 'serif' | 'mono' | 'display' | 'handwriting';
	script: 'latin' | 'cjk';
	license: FontLicense;
	weightRange?: [number, number];
	weights?: number[];
	url: string;
	roles: FontRole[];
	source: string;
};
export const fontCatalog = (fontCatalogJson as unknown as { fonts: CatalogFont[] }).fonts;
export type DesignPackage = {
	$schema?: string;
	format: string;
	version: number;
	id: string;
	name: string;
	description?: string;
	author?: string;
	base: Base;
	scheme?: Scheme;
	params: Params;
	fonts?: Fonts;
	tokens: Record<string, string>;
	components?: Record<string, Record<string, string>>;
};

export const contracts = (contractsJson as unknown as { contracts: Contract[] }).contracts;
export const tokens = (tokenList as unknown as { tokens: TokenInfo[] }).tokens;
export const masterUiVersion = (themeJson as { version: string }).version;
export const categoryLabels = CATEGORY_LABELS as Record<string, string>;
export const scriptLabels = SCRIPT_LABELS as Record<string, string>;
export const kindLabels = KIND_LABELS as Record<string, string>;
export const categories = Object.entries(categoryLabels)
	.map(([id, label]) => ({ id, label, items: contracts.filter((c) => c.category === id) }))
	.filter((g) => g.items.length);

// parsePackage 需要的脈絡；Paper 的基準值取自 kit 建置出的 tokens.json，不必在瀏覽器解析整份 paper.css
export const context = {
	schema: packageSchema,
	base: loadBase(themeJson),
	components: loadComponentProperties(contracts),
	variants: { paper: new Map(tokens.filter((t) => t.paper !== null).map((t) => [t.name, t.paper!])) },
	baseValues,
	fonts: fontCatalog,
};

const themeModules = import.meta.glob('../../kit/themes/*.kallopis.json', { eager: true, import: 'default' }) as Record<string, DesignPackage>;
// 預設是 Kallopis 原本的暖紙風格，其次是舊站的其他風格，master-ui 原生的 Moonstone／Paper 排在後面
const themeOrder = ['parchment', 'elevation', 'micro-elevation', 'modern-minimal', 'dev-precision', 'quant-terminal', 'data-notebook', 'studio-canvas', 'swiss-brutal', 'enterprise-clarity', 'clinical-calm', 'cyber-neon', 'spatial-glass', 'moonstone', 'moonstone-light', 'moonstone-dark', 'paper', 'paper-light', 'paper-dark'];
export const themes = Object.values(themeModules).sort((a, b) => {
	const ia = themeOrder.indexOf(a.id);
	const ib = themeOrder.indexOf(b.id);
	return (ia === -1 ? themeOrder.length : ia) - (ib === -1 ? themeOrder.length : ib) || a.id.localeCompare(b.id);
});
export const DEFAULT_THEME_ID = 'parchment';

export function getContract(name: string) {
	return contracts.find((c) => c.name === name);
}

export function rootClass(c: Contract) {
	return c.classes.find((k) => k.kind === 'root')?.name ?? c.name;
}

// 某 token 在指定基準下的值；Moonstone 有 9 個掛勾預設為空（null）
export function baseTokenValue(name: string, base: Base): string | null {
	const t = tokens.find((x) => x.name === name);
	if (!t) return null;
	return base === 'paper' ? t.paper : t.moonstone;
}
