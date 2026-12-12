// 元件目錄：把 master-ui 的 140 個元件規格、Kallopis 自己補的元件（kit/library/components/<name>.json + .css）
// 與各開源庫的元件對應表（kit/library/components.json）合成一份 kit/library/catalog.json。
// 設計頁、Studio 與未來的生成模型都從這份目錄找「某個庫的某個元件在這裡叫什麼、怎麼寫」。
//
// 同時檢查：
// - 每份元件描述的 class 都寫在它的 CSS 裡，CSS 裡的 class 也都寫在描述裡
// - 描述的 basedOn 與對應表的 library 都是 sources.json 裡允許復刻的庫
// - 對應表的 masterUi 都是存在的元件
//
//   node kit/library/scripts/build-components.mjs          產生
//   node kit/library/scripts/build-components.mjs --check  只比對
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readKit, KIT_ROOT } from '../../scripts/kit-files.mjs';

const LIBRARY = path.join(KIT_ROOT, 'library');
const COMPONENTS = path.join(LIBRARY, 'components');
const OUT = path.join(LIBRARY, 'catalog.json');
const json = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

export function readDescriptors() {
	return fs.readdirSync(COMPONENTS).filter((f) => f.endsWith('.json')).sort()
		.map((f) => ({ file: f, data: json(path.join(COMPONENTS, f)) }));
}

const cssClasses = (css) => new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@layer[^{;]*/g, '').matchAll(/\.([a-z][a-z0-9-]*)/g)].map((m) => m[1]));

export function buildCatalog() {
	const problems = [];
	const { contracts } = readKit();
	const sources = json(path.join(LIBRARY, 'sources.json'));
	const { mappings } = json(path.join(LIBRARY, 'components.json'));
	const allowed = new Set(sources.libraries.filter((l) => l.verdict === 'allowed').map((l) => l.id));
	const masterNames = new Set(contracts.map((c) => c.name));
	const descriptors = readDescriptors();

	for (const { file, data } of descriptors) {
		const where = `kit/library/components/${file}`;
		if (`${data.name}.json` !== file) problems.push(`${where}：name 應為 ${file.replace(/\.json$/, '')}`);
		if (masterNames.has(data.name)) problems.push(`${where}：與 master-ui 元件同名`);
		const cssFile = path.join(KIT_ROOT, '..', data.stylesheet);
		if (!fs.existsSync(cssFile)) { problems.push(`${where}：找不到 ${data.stylesheet}`); continue; }
		const css = fs.readFileSync(cssFile, 'utf8');
		if (!css.includes('@layer components.library')) problems.push(`${data.stylesheet}：樣式要放在 @layer components.library`);
		const declared = new Set(data.classes.map((c) => c.name));
		const written = cssClasses(css);
		for (const c of declared) if (!written.has(c)) problems.push(`${where}：class ${c} 沒有寫在 CSS`);
		for (const c of written) if (!declared.has(c) && !masterNames.has(c) && !masterNames.has(c.split('-')[0])) problems.push(`${data.stylesheet}：class ${c} 沒有寫在描述`);
		for (const b of data.source.basedOn) if (!allowed.has(b.library)) problems.push(`${where}：來源 ${b.library} 不在允許復刻的庫`);
	}
	for (const m of mappings) {
		if (!allowed.has(m.library)) problems.push(`components.json：${m.library} 不在允許復刻的庫`);
		if (m.masterUi && !masterNames.has(m.masterUi)) problems.push(`components.json：${m.library}/${m.name} 指向不存在的 ${m.masterUi}`);
	}

	// 庫的元件 → Kallopis 元件：先看對應表，對應表標 none 的再看自補元件的 basedOn
	const byKallopis = new Map();
	const add = (name, entry) => { if (!byKallopis.has(name)) byKallopis.set(name, []); byKallopis.get(name).push(entry); };
	for (const m of mappings) if (m.masterUi) add(m.masterUi, { library: m.library, name: m.name, match: m.match });
	const covered = new Set();
	for (const { data } of descriptors) for (const b of data.source.basedOn) {
		add(data.name, { library: b.library, name: b.name, match: 'exact' });
		covered.add(`${b.library}/${b.name}`);
	}
	const missing = mappings.filter((m) => m.match === 'none' && !covered.has(`${m.library}/${m.name}`))
		.map((m) => ({ library: m.library, name: m.name }));

	const entry = (name, origin, c, stylesheet) => ({ name, origin, title: c.title, category: c.category, description: c.description, stylesheet, equivalents: byKallopis.get(name) ?? [] });
	const catalog = {
		format: 'kallopis.library-catalog',
		version: 1,
		note: '由 kit/library/scripts/build-components.mjs 產生，請勿手改。origin 為 master-ui 的元件規格在 kit/vendor/master-ui/dist/contracts.json；origin 為 kallopis 的描述在 kit/library/components/<name>.json。',
		components: [
			...contracts.map((c) => entry(c.name, 'master-ui', c, c.stylesheet)),
			...descriptors.map(({ data }) => entry(data.name, 'kallopis', data, data.stylesheet)),
		],
		queued: missing,
	};
	return { catalog, problems };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
	const check = process.argv.includes('--check');
	const { catalog, problems } = buildCatalog();
	const text = `${JSON.stringify(catalog, null, '\t')}\n`;
	const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
	if (current !== text) {
		if (check) problems.push('kit/library/catalog.json 與來源不一致，請執行 build-components.mjs');
		else fs.writeFileSync(OUT, text);
	}
	if (problems.length) {
		console.error(problems.join('\n'));
		process.exit(1);
	}
	const kallopis = catalog.components.filter((c) => c.origin === 'kallopis').length;
	console.log(`${check ? '檢查' : '產生'}完成：${catalog.components.length} 個元件（自補 ${kallopis} 個），${catalog.queued.length} 個待復刻`);
}
