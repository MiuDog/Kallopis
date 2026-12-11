// 建置 kit/dist：tokens.css、themes/*.css、kit.css、catalog.json、catalog.html。
// 用法：node scripts/build.mjs [--sync]
//   --sync：先依 CSS 實際引用改寫各元件規格的 tokens 欄位，再檢查與建置。
// 檢查失敗時中止，不產生任何輸出。
import fs from 'node:fs';
import path from 'node:path';
import { parsePackage, toCss } from '../lib/package.mjs';
import { checkComponent } from '../lib/contract.mjs';
import { buildCatalogHtml } from '../lib/catalog-html.mjs';
import { readKit, KIT_ROOT } from './kit-files.mjs';
import { runCheck } from './check.mjs';

const sync = process.argv.includes('--sync');
const dist = path.join(KIT_ROOT, 'dist');

if (sync) {
	const kit = readKit();
	const registry = new Map(kit.components.map((c) => [c.id, c.contract]));
	let changed = 0;
	for (const component of kit.components) {
		const { referenced } = checkComponent(component, { base: kit.base, schema: kit.contractSchema, registry });
		const tokens = [...referenced].sort();
		if (JSON.stringify(tokens) === JSON.stringify(component.contract.tokens)) continue;
		component.contract.tokens = tokens;
		fs.writeFileSync(component.contractPath, JSON.stringify(component.contract, null, '\t') + '\n');
		changed++;
	}
	console.log(`同步 tokens 欄位：${changed} 個規格更新`);
}

const { errors, kit, usage } = runCheck();
if (errors.length) {
	console.error(errors.join('\n'));
	console.error(`\n檢查失敗：${errors.length} 個問題，未建置`);
	process.exit(1);
}

// 內建主題：依名稱排序，第一個淺色主題作為預設
const resolved = kit.themes.map((theme) => {
	const parsed = parsePackage(theme, { schema: kit.packageSchema, base: kit.base });
	return { theme, tokens: parsed.tokens };
});
const defaultTheme = resolved.find((r) => r.theme.id === 'kallopis-light') ?? resolved[0];
// 元件 CSS：theme 與 stack 先載入，其餘依名稱
const order = ['theme', 'stack', 'text', 'surface'];
const components = [...kit.components].sort((a, b) => {
	const ia = order.indexOf(a.id);
	const ib = order.indexOf(b.id);
	return (ia === -1 ? order.length : ia) - (ib === -1 ? order.length : ib) || a.id.localeCompare(b.id);
});
const kitCss = components.map((c) => `/* ===== ${c.id} ===== */\n${c.css.trim()}\n`).join('\n');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'themes'), { recursive: true });
const header = '/* 由 kit/scripts/build.mjs 產生，請勿手改。 */\n';
fs.writeFileSync(path.join(dist, 'tokens.css'), header + toCss(defaultTheme.tokens));
for (const r of resolved) fs.writeFileSync(path.join(dist, 'themes', `${r.theme.id}.css`), header + toCss(r.tokens));
fs.writeFileSync(path.join(dist, 'kit.css'), header + kitCss);
const catalog = {
	generatedBy: 'kit/scripts/build.mjs',
	components: components.map((c) => c.contract),
	themes: kit.themes.map((t) => ({ id: t.id, name: t.name, description: t.description ?? '', base: t.base })),
	tokens: [...kit.base].map(([p, node]) => ({ path: p, type: node.$type, description: node.$description ?? '', usedBy: usage.get(p) ?? [] })),
};
fs.writeFileSync(path.join(dist, 'catalog.json'), JSON.stringify(catalog, null, '\t') + '\n');
fs.writeFileSync(path.join(dist, 'catalog.html'), buildCatalogHtml({ title: 'Kallopis Catalog', themeName: defaultTheme.theme.name, tokensCss: toCss(defaultTheme.tokens), kitCss, contracts: catalog.components }));
console.log(`建置完成：${components.length} 個元件、${kit.base.size} 個 token、${kit.themes.length} 個主題 → kit/dist`);
