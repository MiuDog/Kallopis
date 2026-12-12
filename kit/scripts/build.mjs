// 建置 kit/dist：每個內建設計包的覆寫 CSS、token 清單、離線 catalog。檢查失敗時中止，不產生任何輸出。
// 用法：node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { baseValue, parsePackage, toCss, TYPE_LABELS } from '../lib/package.mjs';
import { buildCatalogHtml } from '../lib/catalog-html.mjs';
import { KIT_ROOT } from './kit-files.mjs';
import { runCheck } from './check.mjs';

const { errors, kit } = runCheck();
if (errors.length) {
	console.error(errors.join('\n'));
	console.error(`\n檢查失敗：${errors.length} 個問題，未建置`);
	process.exit(1);
}

const dist = path.join(KIT_ROOT, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'themes'), { recursive: true });
const header = '/* 由 kit/scripts/build.mjs 產生，請勿手改。載入在 master-ui 的 standalone.css（或 paper.css）之後。 */\n';
for (const { data } of kit.themes) {
	const parsed = parsePackage(data, kit.context);
	fs.writeFileSync(path.join(dist, 'themes', `${data.id}.css`), header + toCss(parsed, kit.context));
}

// token 清單：名稱、型別、兩種基準的值、引用它的元件
const usedBy = new Map();
for (const c of kit.contracts) for (const t of c.tokens ?? []) usedBy.set(t, [...(usedBy.get(t) ?? []), c.name]);
const tokens = [...kit.context.base.values()].map((t) => ({
	name: t.name,
	type: t.type,
	typeLabel: TYPE_LABELS[t.type],
	moonstone: t.value,
	paper: baseValue(kit.context, t.name, 'paper'),
	usedBy: usedBy.get(t.name) ?? [],
}));
// 產生器與規則的基準值：瀏覽器不必解析 master-ui 的整份 CSS
fs.writeFileSync(path.join(dist, 'base-values.json'), JSON.stringify({ generatedBy: 'kit/scripts/build.mjs', masterUi: kit.lock.version, ...kit.context.baseValues }) + '\n');
fs.writeFileSync(path.join(dist, 'tokens.json'), JSON.stringify({ generatedBy: 'kit/scripts/build.mjs', masterUi: kit.lock.version, tokens }, null, '\t') + '\n');

const moonstone = kit.themes.find((t) => t.data.id === 'moonstone').data;
fs.writeFileSync(path.join(dist, 'catalog.html'), buildCatalogHtml({
	title: 'Kallopis Catalog',
	themeName: moonstone.name,
	baseCss: kit.css.moonstone,
	resetCss: kit.css.base,
	overrideCss: toCss(parsePackage(moonstone, kit.context), kit.context),
	contracts: kit.contracts,
}));
console.log(`建置完成：${kit.contracts.length} 個元件、${tokens.length} 個 token、${kit.themes.length} 個主題 → kit/dist`);
