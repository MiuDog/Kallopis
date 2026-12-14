// 把一個設計包換成「只作用在某個容器」的 CSS。首頁的示範區與 Studio 的舞台共用。
// master-ui 的衍生 token（如 --color-brand-text）在 :root 就已算好，只覆寫單一 token 不會連動；
// 所以容器內重新宣告全部 token：基準值（Moonstone 或 Paper）＋設計包覆寫，換膚才會完整。
// 網頁外框不受影響（Studio v2 規格 SV-09）。每套風格都有深淺兩組色，示範區跟著網頁的日夜切換。
import contractsJson from '../../kit/vendor/master-ui/dist/contracts.json';
import themeJson from '../../kit/vendor/master-ui/dist/theme.json';
import tokenList from '../../kit/dist/tokens.json';
import baseValues from '../../kit/dist/base-values.json';
import { derive, deriveComponents, normalizeParams } from '../../kit/lib/derive.mjs';
import { fontTokens } from '../../kit/lib/fonts.mjs';
import fontCatalog from '../../kit/fonts/catalog.json';

const baseTokens = themeJson.tokens;
const paperValues = new Map(tokenList.tokens.filter((t) => t.paper !== null).map((t) => [t.name, t.paper]));
const rootClass = new Map(contractsJson.contracts.map((c) => [c.name, c.classes.find((k) => k.kind === 'root')?.name ?? c.name]));

// 設計包最終的覆寫：參數推導的 token，再疊上進階手改（v3）
export function packageTokens(pkg) {
	return { ...derive(pkg.params ?? {}, pkg.base, baseValues), ...(pkg.tokens ?? {}) };
}

export function scopedThemeCss(pkg, selector) {
	const overrides = packageTokens(pkg);
	const tokens = baseTokens.map(({ name, value }) => {
		const base = pkg.base === 'paper' && paperValues.has(name) ? paperValues.get(name) : value;
		return `${name}:${overrides[name] ?? base}`;
	});
	// 風格自己的字型只在容器內生效；網頁外框維持 Kallopis 自己的字型
	const fonts = Object.entries(fontTokens(pkg.fonts, fontCatalog.fonts, { scoped: true })).map(([k, v]) => `${k}:${v}`);
	if (fonts.length) fonts.push('font-family:var(--font-family-sans)');
	let css = `@layer theme{${selector}{${[...tokens, ...fonts].join(';')}}}\n`;
	// 元件變數：間距參數推導的值，再疊上進階手改
	const components = deriveComponents(normalizeParams(pkg.params ?? {}, baseValues, pkg.base));
	for (const [name, props] of Object.entries(pkg.components ?? {})) components[name] = { ...components[name], ...props };
	const rules = Object.entries(components).map(
		([name, props]) => `${selector} .${rootClass.get(name) ?? name}{${Object.entries(props).map(([k, v]) => `${k}:${v}`).join(';')}}`,
	);
	if (rules.length) css += `@layer components{${rules.join('\n')}}\n`;
	return css;
}
