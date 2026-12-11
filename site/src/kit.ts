// Studio 讀取 Kit 的唯一入口：基準 token、schema、內建設計包與元件規格都從 kit/ 取得，不另存第二份。
import { loadBase } from '../../kit/lib/package.mjs';
import { CATEGORY_LABELS } from '../../kit/lib/catalog-html.mjs';
import baseTree from '../../kit/tokens/base.tokens.json';
import packageSchema from '../../kit/schemas/design-package.v1.json';
import catalog from '../../kit/dist/catalog.json';

export type PropSpec = {
	type: 'string' | 'enum' | 'boolean';
	label: string;
	default?: string | boolean;
	options?: Record<string, string>;
	on?: string;
	off?: string;
};
export type Snippet = { id: string; title: string; html: string; note?: string };
export type Contract = {
	id: string;
	name: string;
	title: string;
	category: string;
	purpose: string;
	semantics: string;
	whenToUse: string[];
	whenNotToUse: string[];
	rules: string[];
	classes: Record<string, string>;
	params: string[];
	tokens: string[];
	template: string;
	props: Record<string, PropSpec>;
	examples: Snippet[];
	states: Snippet[];
	a11y: string[];
	behavior: string[];
	responsive: string;
	zones: string[];
	related: string[];
	parity: string[];
};
export type TokenInfo = { path: string; type: string; description: string; usedBy: string[] };
export type DesignPackage = {
	$schema?: string;
	format: string;
	version: number;
	id: string;
	name: string;
	description?: string;
	author?: string;
	base: 'light' | 'dark';
	tokens?: Record<string, unknown>;
	components?: Record<string, unknown>;
};

export const base = loadBase(baseTree);
export const schema = packageSchema;
export const components = (catalog as unknown as { components: Contract[] }).components;
export const tokens = (catalog as unknown as { tokens: TokenInfo[] }).tokens;
export const categories = Object.entries(CATEGORY_LABELS as Record<string, string>).map(([id, label]) => ({ id, label }));

const themeModules = import.meta.glob('../../kit/themes/*.kallopis.json', { eager: true, import: 'default' }) as Record<string, DesignPackage>;
// 內建主題：Kallopis 預設四個在前，其餘依名稱排序
const themeOrder = ['kallopis-light', 'kallopis-dark', 'kallopis-ultra-dark', 'kallopis-transparent'];
export const themes = Object.values(themeModules).sort((a, b) => {
	const ia = themeOrder.indexOf(a.id);
	const ib = themeOrder.indexOf(b.id);
	return (ia === -1 ? themeOrder.length : ia) - (ib === -1 ? themeOrder.length : ib) || a.id.localeCompare(b.id);
});
export const DEFAULT_THEME_ID = 'kallopis-light';

export function getComponent(id: string) {
	return components.find((c) => c.id === id);
}
