// 產生每種用途的整頁畫面（kit/library/screens/<id>.html）。
// 畫面只由 master-ui 元件規格的範例 HTML 與版面元件組成，所以套上任何一套風格的設計包時，
// 元件、字型與顏色全部來自那一套風格本身。配方的 screen 欄位指向這裡的 id。
//
//   node kit/library/scripts/build-screens.mjs          產生
//   node kit/library/scripts/build-screens.mjs --check  只比對
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readKit, KIT_ROOT } from '../../scripts/kit-files.mjs';

const OUT = path.join(KIT_ROOT, 'library', 'screens');

// 每個畫面：版面（shell 有側欄、page 是單欄頁面）、側欄用的導覽、主區依序放入的元件
export const SCREENS = {
	analytics: { name: '數據分析', layout: 'shell', side: ['nav'], main: [['heading'], ['stat', 'stat', 'stat', 'meter'], ['chart', 'breakdown'], ['table'], ['heatmap', 'sparkline']] },
	finance: { name: '金融看盤', layout: 'shell', side: ['nav'], main: [['heading'], ['stat', 'stat', 'odometer'], ['chart'], ['table', 'price'], ['uptime']] },
	admin: { name: '後台管理', layout: 'shell', side: ['nav'], main: [['breadcrumb'], ['heading'], ['toolbar', 'input'], ['table'], ['pagination'], ['alert']] },
	'dev-tools': { name: '開發工具', layout: 'shell', side: ['tree'], main: [['tabs'], ['snippet'], ['code'], ['trace', 'timeline'], ['kbd']] },
	editorial: { name: '內容編輯', layout: 'page', main: [['breadcrumb'], ['heading'], ['figure'], ['quote'], ['toc', 'citation'], ['revision']] },
	media: { name: '影音娛樂', layout: 'page', main: [['navbar'], ['player'], ['waveform'], ['carousel'], ['card', 'card', 'card']] },
	creative: { name: '創作工具', layout: 'shell', side: ['tree'], main: [['toolbar'], ['window'], ['swatch', 'gradient'], ['slider', 'segmented']] },
	workbench: { name: '工作台', layout: 'shell', side: ['nav'], main: [['tabs'], ['kanban'], ['thread', 'checklist']] },
	health: { name: '醫療', layout: 'shell', side: ['nav'], main: [['heading'], ['stat', 'stat', 'gauge'], ['schedule'], ['data-list'], ['banner']] },
	general: { name: '一般應用', layout: 'page', main: [['navbar'], ['heading'], ['card', 'card', 'card'], ['input', 'select', 'switch'], ['empty']] },
};

// 配方的 use（第一個用途）對應到的畫面
export const SCREEN_FOR_USE = { data: 'analytics', finance: 'finance', admin: 'admin', 'dev-tools': 'dev-tools', editorial: 'editorial', media: 'media', creative: 'creative', workbench: 'workbench', health: 'health', general: 'general' };

const indent = (html, pad) => html.split('\n').map((l) => (l ? pad + l : l)).join('\n');

export function renderScreen(id, contracts) {
	const screen = SCREENS[id];
	const example = (name) => {
		const c = contracts.find((x) => x.name === name);
		if (!c) throw new Error(`畫面 ${id} 使用了不存在的元件 ${name}`);
		return c.example.trim();
	};
	const used = new Set();
	const row = (names) => {
		names.forEach((n) => used.add(n));
		const parts = names.map(example);
		return parts.length === 1 ? parts[0] : `<div class="auto-grid">\n${parts.map((p) => indent(`<div>\n${indent(p, '\t')}\n</div>`, '\t')).join('\n')}\n</div>`;
	};
	const main = screen.main.map(row).join('\n');
	let body;
	if (screen.layout === 'shell') {
		used.add('shell');
		const side = row(screen.side);
		body = `<div class="shell">\n\t<div class="shell-sidebar">\n${indent(side, '\t\t')}\n\t</div>\n\t<main class="shell-main">\n${indent(main, '\t\t')}\n\t</main>\n</div>`;
	} else {
		used.add('page');
		body = `<div class="page">\n\t<main>\n${indent(main, '\t\t')}\n\t</main>\n</div>`;
	}
	const head = `<!-- Kallopis 整頁畫面：${id}（${screen.name}）。由 kit/library/scripts/build-screens.mjs 產生，請勿手改。\n     只使用 master-ui 元件：${[...used].sort().join(', ')} -->`;
	return `${head}\n${body}\n`;
}

export function buildScreens({ write = true } = {}) {
	const { contracts } = readKit();
	const problems = [];
	fs.mkdirSync(OUT, { recursive: true });
	for (const id of Object.keys(SCREENS)) {
		const file = path.join(OUT, `${id}.html`);
		const html = renderScreen(id, contracts);
		const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
		if (current === html) continue;
		if (write) fs.writeFileSync(file, html);
		else problems.push(`kit/library/screens/${id}.html 與產生結果不一致，請執行 build-screens.mjs`);
	}
	return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
	const problems = buildScreens({ write: !process.argv.includes('--check') });
	if (problems.length) {
		console.error(problems.join('\n'));
		process.exit(1);
	}
	console.log(`完成：${Object.keys(SCREENS).length} 個整頁畫面`);
}
