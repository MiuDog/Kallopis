// 公開站台：沿用舊版 github.io 的外框（玻璃頂列、Mega 選單、語言與日夜切換、Hero 光暈、風格網格），
// 所有元件預覽改用 master-ui 的 HTML/CSS 元件，配色與元件值逐一來自 kit/themes 的設計包。
// 路由（hash，GitHub Pages 不需伺服器改寫）：#/ 主頁、#/styles/<id> 風格頁、#/styles/<id>/<類別> 素材庫。
// 色票設計、排版等編輯功能交給 Studio（studio/）。
import './layers.css';
import '../../kit/vendor/master-ui/dist/standalone.css';
import './kallopis-v1.css';
import './theme-surfaces.css';
import './public-site.css';
import './previews.css';
import '../shared/dropdown.css';
import { attach } from '../../kit/vendor/master-ui/behaviors/index.js';
import contractsJson from '../../kit/vendor/master-ui/dist/contracts.json';
import themeJson from '../../kit/vendor/master-ui/dist/theme.json';
import { scopedThemeCss } from '../shared/scoped-theme.js';
import { createDropdown } from '../shared/dropdown.js';
import { i18n as legacyI18n } from './i18n.js';
import { DEFAULT_STYLE, STYLES, TAG_GROUPS } from './styles.js';

const packages = Object.fromEntries(
	Object.values(import.meta.glob('../../kit/themes/*.kallopis.json', { eager: true, import: 'default' })).map((p) => [p.id, p]),
);
const contracts = contractsJson.contracts;
const STUDIO = 'studio/';

// ---------- 文字 ----------
// 舊站字典為底，新路由與改寫過的入口在這裡覆寫
const i18n = {
	en: {
		...legacyI18n.en,
		mHomeStylesDesc: 'Every style, drawn with the same components',
		mDesignColor: 'Theme Editor', mDesignColorDesc: 'Change colors, radii and type in the Studio',
		mDesignComp: 'Style Preview', mDesignCompDesc: 'Pick a style on the home page to preview its components',
		mDesignLibrary: 'Component Library', mDesignLibraryDesc: 'Browse all master-ui components in the Studio',
		mUsageLib: 'Download the Kit', mUsageLibDesc: 'Export plain HTML/CSS with your style as a zip',
		mUsageSkills: 'AI Skills', mUsageSkillsDesc: 'Rules that keep coding agents inside the Kit',
		mUsageRef: 'References', mUsageRefDesc: 'Component contracts, classes and tokens in the Studio',
		headerCta: 'Open Studio', heroCta: 'Open Studio',
		heroSubtitle: 'One set of plain HTML/CSS components, many design styles. Preview each style here, then tune and export it in the Studio.',
		stylePreviewTitle: 'Style Preview',
		block3CompTitle: 'Component Library', block3CompBody: 'Open a category to see every component in this style.',
		variantLabel: 'VARIANT', editInStudio: 'Edit in Studio ↗', exportStyle: 'Export Kit ↗',
		styleTokensTitle: 'Style Tokens', styleTokensNote: 'Every value here comes from this style\'s design package. Change them in the Studio and export the result.',
		editTokensBtn: 'Edit tokens in Studio ↗', backStyleBtn: '← Back to Style', styleLabel: 'STYLE',
		browseTitle: 'All styles', browseSearch: 'Search by name, use or feel', browseClear: 'Clear', browseSubmit: 'Search',
		browseCount: (n, total) => n === total ? `Showing all ${total} cards` : `${n} of ${total} cards`, propPalette: 'Palette', propRadius: 'Corner radius', propType: 'Type scale', propPaletteDesc: 'Brand, status and surface colors.', propRadiusDesc: 'Chip, control and surface corners.', propTypeDesc: 'From micro labels to titles.', browseEmptyTitle: 'Nothing matches', screenTitle: 'Whole screen', screenDesc: 'A full workspace screen in this style.',
		openInStudio: 'Open in Studio ↗', copyHtml: 'Copy HTML', copied: 'Copied', needsScript: 'Needs behaviors.js', optionalScript: 'Script optional',
		componentsCount: (n) => `${n} components`, baseLabel: (b) => `base · ${b}`,
		masterCardDomain: 'Original', masterUiName: 'Master UI',
		footerIndexJson: 'Token list JSON ↗',
		docCard1Title: 'Many styles, one markup',
	},
	'zh-Hant': {
		...legacyI18n['zh-Hant'],
		mHomeStylesDesc: '每一套風格都用同一組元件呈現',
		mDesignColor: '主題編輯', mDesignColorDesc: '在 Studio 調整色彩、圓角與字型',
		mDesignComp: '風格預覽', mDesignCompDesc: '在主頁挑一個風格，預覽它的元件',
		mDesignLibrary: '元件素材庫', mDesignLibraryDesc: '在 Studio 瀏覽全部 master-ui 元件',
		mUsageLib: '下載 Kit', mUsageLibDesc: '把套好風格的純 HTML/CSS 匯出成 zip',
		mUsageSkills: 'AI Skills', mUsageSkillsDesc: '讓寫程式的代理留在 Kit 規範內的規則',
		mUsageRef: '參考文件', mUsageRefDesc: '在 Studio 查看元件規格、class 與 token',
		headerCta: '開啟 Studio', heroCta: '開啟 Studio',
		heroSubtitle: '一組純 HTML/CSS 元件，多種設計風格。先在這裡預覽每一套風格，再到 Studio 調整並匯出。',
		block3CompTitle: '元件素材庫', block3CompBody: '點開類別即可看到此風格下的全部元件。',
		variantLabel: '變體', editInStudio: '在 Studio 編輯 ↗', exportStyle: '匯出 Kit ↗',
		styleTokensTitle: '風格 Token', styleTokensNote: '這裡的每個值都來自此風格的設計包。到 Studio 修改後即可匯出。',
		editTokensBtn: '在 Studio 編輯 Token ↗', backStyleBtn: '← 回到風格', styleLabel: '風格',
		browseTitle: '所有風格', browseSearch: '搜尋名稱、用途或質感', browseClear: '清除', browseSubmit: '搜尋',
		browseCount: (n, total) => n === total ? `顯示全部 ${total} 張卡片` : `${n} / ${total} 張卡片`, propPalette: '色票', propRadius: '圓角', propType: '字級', propPaletteDesc: '主色、狀態色與表面色。', propRadiusDesc: '標籤、控制項與容器的圓角。', propTypeDesc: '從最小標籤到標題的字級階層。', browseEmptyTitle: '沒有符合的卡片', screenTitle: '整個畫面', screenDesc: '以這套風格呈現的完整工作區畫面。',
		openInStudio: '在 Studio 開啟 ↗', copyHtml: '複製 HTML', copied: '已複製', needsScript: '需要 behaviors.js', optionalScript: '可選腳本',
		componentsCount: (n) => `${n} 個元件`, baseLabel: (b) => `基準 · ${b}`,
		masterCardDomain: '原始外觀', masterUiName: 'Master UI',
		footerIndexJson: 'Token 清單 JSON ↗',
	},
};

// master-ui 類別的中英名稱
const CATEGORY_NAMES = {
	Actions: { en: 'Actions', 'zh-Hant': '動作' }, Forms: { en: 'Forms', 'zh-Hant': '表單' },
	Navigation: { en: 'Navigation', 'zh-Hant': '導覽' }, Overlays: { en: 'Overlays', 'zh-Hant': '浮層' },
	Feedback: { en: 'Feedback', 'zh-Hant': '回饋' }, 'Data display': { en: 'Data display', 'zh-Hant': '資料' },
	Content: { en: 'Content', 'zh-Hant': '內容' }, Typography: { en: 'Typography', 'zh-Hant': '文字' },
	Media: { en: 'Media', 'zh-Hant': '媒體' }, Structure: { en: 'Structure', 'zh-Hant': '結構' },
	Materials: { en: 'Materials', 'zh-Hant': '材質' }, Layouts: { en: 'Layouts', 'zh-Hant': '版面' },
};
const CATEGORIES = Object.keys(CATEGORY_NAMES).filter((id) => contracts.some((c) => c.category === id));

let lang = 'en';
let mode = 'light';
const t = (key, ...args) => {
	const v = (i18n[lang] ?? i18n.en)[key] ?? i18n.en[key] ?? key;
	return typeof v === 'function' ? v(...args) : v;
};
const local = (obj) => obj?.[lang] ?? obj?.en ?? '';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- 風格 → 局部 CSS ----------
const baseTokens = themeJson.tokens;
const rootClassOf = (name) => contracts.find((c) => c.name === name)?.classes.find((k) => k.kind === 'root')?.name ?? name;
const styleCss = (pkg) => scopedThemeCss(pkg, `[data-kp-style="${pkg.id}"]`);

const styleSheet = document.createElement('style');
styleSheet.id = 'kp-styles';
styleSheet.textContent = STYLES.filter((s) => packages[s.id]).map((s) => styleCss(packages[s.id])).join('');
document.head.append(styleSheet);

// 預覽容器：套上風格與明暗，掛上 master-ui 行為；舊的行為先解除
const detachers = new WeakMap();
function stage(el, styleId, html) {
	detachers.get(el)?.();
	el.dataset.kpStyle = styleId;
	el.dataset.kpMode = mode;
	el.innerHTML = html;
	detachers.set(el, attach(el));
}
function syncModes() {
	for (const el of document.querySelectorAll('[data-kp-style]')) el.dataset.kpMode = mode;
}

// 預覽內的範例連結（href="/projects" 之類）不跳頁
document.addEventListener('click', (e) => {
	const a = e.target.closest('[data-kp-style] a[href]');
	if (a && !a.hasAttribute('data-kp-link')) e.preventDefault();
});

// ---------- 主頁 ----------
const masterCards = document.getElementById('master-ui-cards');
function renderMasterCards() {
	// 兩張 master-ui 原生風格卡，縮圖本身就是真元件
	masterCards.innerHTML = '';
	masterCards.style.display = 'contents';
	for (const id of ['moonstone']) {
		const s = STYLES.find((x) => x.id === id);
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'style-grid-card';
		btn.dataset.themeId = id;
		btn.innerHTML = `<div class="rep-canvas kp-card-canvas"></div><div class="revolve-card-footer"><span class="revolve-card-name">${esc(t('masterUiName'))}</span><span class="domain-pill">${esc(t('masterCardDomain'))}</span></div>`;
		masterCards.append(btn);
		stage(btn.querySelector('.kp-card-canvas'), s.id, `
			<div class="kp-mini-app">
				<div class="kp-mini-row"><span class="badge badge-dot badge-success">Live</span><span class="kbd">⌘K</span></div>
				<div class="card card-flat kp-mini-card"><p class="stat-label">Requests</p><p class="kp-mini-value">1.28M</p></div>
				<div class="kp-mini-row"><button type="button" class="btn btn-sm" tabindex="-1">Logs</button><button type="button" class="btn btn-sm btn-primary" tabindex="-1">Visit</button></div>
			</div>`);
	}
}

function updateCounts() {
	const set = (key, v) => { for (const el of document.querySelectorAll(`[data-count="${key}"]`)) el.textContent = v; };
	set('styles', STYLES.length);
	set('tokens', baseTokens.length);
	set('components', contracts.length);
	const foot = document.getElementById('footer-style-count');
	if (foot) foot.textContent = `master-ui ${themeJson.version} · ${STYLES.length} Styles`;
}

// ---------- 風格頁 ----------
const REP_TEXT = {
	en: { ws: 'Atlas Workspace', nav: ['Overview', 'Deployments', 'Domains', 'Analytics', 'Settings'], tabs: ['Activity', 'Usage', 'Logs'], share: 'Share', publish: 'Publish', stats: [['Requests', '1.28M', '12.4%'], ['Latency', '84 ms', '3.1%'], ['Errors', '0.02%', '0.4%']], cols: ['Project', 'Region', 'Status', 'Requests'], rows: [['Atlas', 'Tokyo', 'Ready', '1,284,019'], ['Borealis', 'Frankfurt', 'Building', '94,201'], ['Cirrus', 'Oregon', 'Ready', '402,118'], ['Delta', 'Singapore', 'Failed', '12,904']], sel: 'Selected', auto: 'Auto deploy', build: 'Build 3 of 5', views: ['List', 'Board'], people: [['Ada Lovelace', 'Owner'], ['Alan Turing', 'Admin']], alertTitle: 'Preview ready', alertBody: 'Open the preview to review changes.' },
	'zh-Hant': { ws: 'Atlas 工作區', nav: ['總覽', '部署', '網域', '分析', '設定'], tabs: ['動態', '用量', '紀錄'], share: '分享', publish: '發布', stats: [['請求數', '1.28M', '12.4%'], ['延遲', '84 ms', '3.1%'], ['錯誤率', '0.02%', '0.4%']], cols: ['專案', '區域', '狀態', '請求數'], rows: [['Atlas', '東京', '就緒', '1,284,019'], ['Borealis', '法蘭克福', '建置中', '94,201'], ['Cirrus', '奧勒岡', '就緒', '402,118'], ['Delta', '新加坡', '失敗', '12,904']], sel: '目前選取', auto: '自動部署', build: '建置 3 / 5', views: ['清單', '看板'], people: [['Ada Lovelace', '擁有者'], ['Alan Turing', '管理員']], alertTitle: '預覽已就緒', alertBody: '打開預覽檢查這次的變更。' },
};
const STATUS_BADGE = ['badge-success', 'badge-info', 'badge-success', 'badge-danger'];
const upIcon = '<svg class="icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4"/></svg>';
const repState = { nav: 0, tab: 0, row: 0 };

function repHtml(style) {
	const r = REP_TEXT[lang] ?? REP_TEXT.en;
	const row = r.rows[repState.row];
	return `
	<div class="window kp-rep-window">
		<div class="window-bar">
			<span class="window-controls" aria-hidden="true"><span></span><span></span><span></span></span>
			<span class="window-title">${esc(r.ws)}</span>
		</div>
		<div class="window-body kp-rep">
			<div class="kp-rep-bar">
				<div class="kp-rep-brand"><span class="avatar avatar-sm avatar-square" role="img" aria-label="Atlas">A</span><strong>${esc(r.ws)}</strong><span class="badge badge-sm badge-dot badge-success">${esc(style.id)}</span></div>
				<div class="kp-rep-actions">
					<div class="segmented segmented-sm" role="radiogroup" aria-label="View">${r.views.map((v, i) => `<label class="segmented-item"><input type="radio" class="segmented-input" name="rep-view" ${i === 0 ? 'checked' : ''}>${esc(v)}</label>`).join('')}</div>
					<button type="button" class="btn btn-sm">${esc(r.share)}</button>
					<button type="button" class="btn btn-sm btn-primary">${esc(r.publish)}</button>
				</div>
			</div>
			<div class="kp-rep-body">
				<aside class="kp-rep-side">
					<nav class="nav" aria-label="Workspace">${r.nav.map((n, i) => `<a class="nav-item" href="#" data-rep-nav="${i}" ${i === repState.nav ? 'aria-current="page"' : ''}>${esc(n)}${i === 1 ? '<span class="nav-end">4</span>' : ''}</a>`).join('')}</nav>
				</aside>
				<section class="kp-rep-main">
					<h3 class="heading kp-rep-heading">${esc(r.nav[repState.nav])}</h3>
					<nav class="tabs tabs-sm" aria-label="Section">${r.tabs.map((n, i) => `<a class="tabs-item" href="#" data-rep-tab="${i}" ${i === repState.tab ? 'aria-current="page"' : ''}>${esc(n)}</a>`).join('')}</nav>
					<div class="kp-rep-stats">${r.stats.map(([l, v, d]) => `<div class="card card-flat"><div class="card-body"><div class="stat"><p class="stat-label">${esc(l)}</p><div class="stat-row"><p class="stat-value">${esc(v)}</p><p class="stat-delta stat-delta-up">${upIcon}${esc(d)}</p></div></div></div></div>`).join('')}</div>
					<table class="table table-interactive">
						<thead><tr class="table-row">${r.cols.map((c, i) => `<th class="table-heading${i === 3 ? ' table-numeric' : ''}" scope="col">${esc(c)}</th>`).join('')}</tr></thead>
						<tbody>${r.rows.map((x, i) => `<tr class="table-row" data-rep-row="${i}" ${i === repState.row ? 'aria-selected="true"' : ''}><th class="table-cell table-primary" scope="row">${esc(x[0])}</th><td class="table-cell">${esc(x[1])}</td><td class="table-cell"><span class="badge badge-sm badge-dot ${STATUS_BADGE[i]}">${esc(x[2])}</span></td><td class="table-cell table-numeric">${esc(x[3])}</td></tr>`).join('')}</tbody>
					</table>
				</section>
				<aside class="kp-rep-aux">
					<article class="card">
						<header class="card-header"><h3 class="card-title">${esc(row[0])}</h3><p class="card-description">${esc(r.sel)} · ${esc(row[1])}</p></header>
						<div class="card-body"><ul class="list">${r.people.map(([n, role]) => `<li class="list-row"><span class="avatar avatar-sm" role="img" aria-label="${esc(n)}">${esc(n.split(' ').map((w) => w[0]).join(''))}</span><div class="list-body"><p class="list-title">${esc(n)}</p></div><span class="list-end">${esc(role)}</span></li>`).join('')}</ul></div>
					</article>
					<label class="check"><input type="checkbox" role="switch" class="switch" checked> ${esc(r.auto)}</label>
					<label class="field">${esc(r.build)}<progress class="progress" value="3" max="5">60%</progress></label>
					<div class="alert alert-info" role="status"><div class="alert-body"><p class="alert-title">${esc(r.alertTitle)}</p><p class="alert-description">${esc(r.alertBody)}</p></div></div>
				</aside>
			</div>
		</div>
	</div>`;
}

const DOCK_TEXT = {
	en: { actions: 'Actions', forms: 'Forms', feedback: 'Feedback', data: 'Data', primary: 'Primary', secondary: 'Secondary', quiet: 'Quiet', synced: 'Synced', draft: 'Draft', name: 'Project name', notify: 'Email notifications', storage: '7.4 of 10 GB used', saved: 'Changes saved', topics: ['Design', 'Research', 'Ops'] },
	'zh-Hant': { actions: '動作', forms: '表單', feedback: '回饋', data: '資料', primary: '主要', secondary: '次要', quiet: '安靜', synced: '已同步', draft: '草稿', name: '專案名稱', notify: 'Email 通知', storage: '已使用 7.4 / 10 GB', saved: '變更已儲存', topics: ['設計', '研究', '維運'] },
};
function dockHtml() {
	const d = DOCK_TEXT[lang] ?? DOCK_TEXT.en;
	const tile = (title, body) => `<div class="kp-dock-tile"><p class="kp-dock-head">${esc(title)}</p>${body}</div>`;
	return `<div class="kp-dock-grid">
		${tile(d.actions, `<div class="kp-row"><button type="button" class="btn btn-primary btn-sm">${esc(d.primary)}</button><button type="button" class="btn btn-sm">${esc(d.secondary)}</button><button type="button" class="btn btn-quiet btn-sm">${esc(d.quiet)}</button></div><div class="kp-row"><span class="badge badge-dot badge-success">${esc(d.synced)}</span><span class="badge badge-outline">${esc(d.draft)}</span><span class="kbd">⌘S</span></div>`)}
		${tile(d.forms, `<label class="field">${esc(d.name)}<input class="input input-sm" value="Kallopis"></label><label class="check"><input type="checkbox" role="switch" class="switch" checked> ${esc(d.notify)}</label>`)}
		${tile(d.feedback, `<div class="alert alert-success" role="status"><div class="alert-body"><p class="alert-title">${esc(d.saved)}</p></div></div><label class="field">${esc(d.storage)}<meter class="meter" min="0" max="10" low="6" high="9" optimum="0" value="7.4"></meter></label>`)}
		${tile(d.data, `<div class="kp-row" role="group" aria-label="Topics">${d.topics.map((x, i) => `<label class="chip"><input type="checkbox" class="chip-input" ${i === 0 ? 'checked' : ''}>${esc(x)}</label>`).join('')}</div><div class="kp-row"><span class="avatar-group"><span class="avatar avatar-sm" role="img" aria-label="Ada">AL</span><span class="avatar avatar-sm" role="img" aria-label="Alan">AT</span><span class="avatar avatar-sm" role="img" aria-label="Grace">GH</span></span><span class="spinner spinner-sm" role="status" aria-label="Loading"></span></div>`)}
	</div>`;
}

// 類別卡的縮圖：每類挑一個不需要腳本就能靜態呈現的代表元件
const CATEGORY_SAMPLE = { Actions: 'button', Forms: 'segmented', Navigation: 'tabs', Overlays: 'menu', Feedback: 'alert', 'Data display': 'stat', Content: 'list', Typography: 'heading', Media: 'window', Structure: 'accordion', Materials: 'surface', Layouts: 'auto-grid' };
const SAMPLE_HTML = {
	// 版面類只有排列沒有外觀，縮圖放幾張卡片才看得出格線
	'auto-grid': `<div class="auto-grid">${['Atlas', 'Borealis', 'Cinder', 'Delta'].map((n) => `<article class="card card-flat"><div class="card-body"><p class="card-title">${n}</p><p class="card-description">${n.toLowerCase()}.dev</p></div></article>`).join('')}</div>`,
	// 浮層類元件預設隱藏，縮圖改用靜態的選單面板表示
	menu: '<div class="kp-static-menu sheet sheet-floating"><button type="button" class="menu-item" tabindex="-1">Rename</button><button type="button" class="menu-item" tabindex="-1">Duplicate</button><hr class="menu-separator"><button type="button" class="menu-item menu-item-danger" tabindex="-1">Delete</button></div>',
};
const sampleOf = (category) => {
	const name = CATEGORY_SAMPLE[category];
	return SAMPLE_HTML[name] ?? contracts.find((c) => c.name === name)?.example ?? contracts.find((c) => c.category === category)?.example ?? '';
};

const href = {
	style: (id) => `#/styles/${encodeURIComponent(id)}`,
	library: (id, cat) => `#/styles/${encodeURIComponent(id)}/${encodeURIComponent(cat)}`,
	studio: (id, path = '#/') => `${STUDIO}?style=${encodeURIComponent(id)}${path}`,
};

function swatchHtml(pkg) {
	const keys = [
		['--color-surface-base', 'surface-base'], ['--color-surface-raised', 'surface-raised'], ['--color-surface-tray', 'surface-tray'],
		['--color-text-strong', 'text-strong'], ['--color-text-muted', 'text-muted'], ['--color-line-contour', 'line-contour'],
		['--color-brand', 'brand'], ['--color-success', 'success'], ['--color-warning', 'warning'], ['--color-danger', 'danger'],
	];
	return keys.map(([name, label]) => `<div class="kp-swatch"><span class="kp-swatch-chip" style="background:var(${name})"></span><span class="kp-swatch-name">${label}</span></div>`).join('')
		+ ['--radius-control', '--radius-surface'].map((name) => `<div class="kp-swatch"><span class="kp-swatch-chip kp-swatch-radius" style="border-radius:var(${name})"></span><span class="kp-swatch-name">${name.slice(2)}</span></div>`).join('');
}

function renderStylePage(id) {
	const style = STYLES.find((s) => s.id === id) ?? STYLES.find((s) => s.id === DEFAULT_STYLE);
	const pkg = packages[style.id];
	document.getElementById('style-meta').textContent = `${style.id} · master-ui ${themeJson.version}`;
	document.getElementById('style-title').textContent = local(style.name);
	document.getElementById('style-desc').textContent = local(style.desc);
	document.getElementById('style-open-studio').href = href.studio(style.id);
	document.getElementById('style-open-export').href = href.studio(style.id, '#/export');
	document.getElementById('style-edit-tokens').href = href.studio(style.id, '#/theme');
	document.getElementById('style-base-badge').textContent = t('baseLabel', pkg.base);

	// 同家族的變體（立體浮層、Master UI）
	const family = STYLES.filter((s) => s.family === style.family);
	const bar = document.getElementById('style-variant-bar');
	bar.hidden = family.length < 2;
	document.getElementById('style-variant-tabs').innerHTML = family.map((s) => `<a class="mini-tab" role="tab" href="${href.style(s.id)}" aria-selected="${s.id === style.id}">${esc(local(s.name).replace(/^Master UI · /, ''))}</a>`).join('');

	stage(document.getElementById('style-rep-stage'), style.id, repHtml(style));
	stage(document.getElementById('style-live-dock'), style.id, dockHtml());
	// 面板本身維持 Kallopis 外框，只有色票區讀這個風格的 token
	const swatches = document.getElementById('style-swatches');
	swatches.dataset.kpStyle = style.id;
	swatches.dataset.kpMode = mode;
	swatches.innerHTML = swatchHtml(pkg);

	// 元件類別卡：縮圖是該類代表元件的真實 HTML
	const grid = document.getElementById('style-category-grid');
	grid.innerHTML = CATEGORIES.map((cat) => {
		const n = contracts.filter((c) => c.category === cat).length;
		return `<a class="category-card kp-category-card" href="${href.library(style.id, cat)}"><div class="category-visual kp-category-visual" data-cat="${esc(cat)}"></div><span class="category-label">${esc(local(CATEGORY_NAMES[cat]))}<small>${esc(t('componentsCount', n))}</small></span></a>`;
	}).join('');
	for (const el of grid.querySelectorAll('[data-cat]')) stage(el, style.id, `<div class="kp-mini" inert>${sampleOf(el.dataset.cat)}</div>`);

	renderOtherStyles(style.id);
}

// 風格縮圖卡：其他風格（連到風格頁）與設計入口的範本選擇（連進 Studio）共用
function styleCards(grid, list, link) {
	grid.innerHTML = list.map((s) => `
		<a class="style-grid-card" href="${link(s)}">
			<div class="rep-canvas kp-other-canvas" data-other="${s.id}"></div>
			<div class="revolve-card-footer"><span class="revolve-card-name">${esc(local(s.name))}</span><span class="revolve-card-arrow">↗</span></div>
		</a>`).join('');
	for (const el of grid.querySelectorAll('[data-other]')) {
		stage(el, el.dataset.other, `<div class="kp-other" inert><span class="badge badge-dot badge-success">${esc(el.dataset.other)}</span><div class="kp-row"><button type="button" class="btn btn-sm btn-primary">Primary</button><button type="button" class="btn btn-sm">Secondary</button></div><div class="kp-other-swatches"><span style="background:var(--color-surface-raised)"></span><span style="background:var(--color-surface-tray)"></span><span style="background:var(--color-brand)"></span></div></div>`);
	}
}

function renderOtherStyles(currentId) {
	styleCards(document.getElementById('other-styles-grid'), STYLES.filter((s) => s.id !== currentId), (s) => href.style(s.id));
}

// ---------- 設計頁：所有風格的瀏覽頁（瀑布流＋搜尋＋標籤篩選） ----------
// 點卡片以該風格為範本進入 Studio（?style=<id>）；Studio 只有一頁（風格面板＋全部元件），元件卡會捲到該元件
const STUDIO_PAGES = [];
const TAG_LABELS = Object.assign({}, ...TAG_GROUPS.map((g) => g.tags));
// applied 是目前套用的條件；draft 是搜尋框裡還沒按「搜尋」的條件。標籤一律取交集
const browse = { applied: { query: '', tags: new Set() }, draft: { query: '', tags: new Set() }, open: false, next: undefined };

// 每張卡的縮圖輪流用不同高度的樣本，讓瀑布流有高低錯落
const BROWSE_SAMPLES = [
	() => `<div class="kp-row"><button type="button" class="btn btn-sm btn-primary">Primary</button><button type="button" class="btn btn-sm">Secondary</button></div>`,
	() => `<article class="card card-flat"><div class="card-body"><div class="stat"><p class="stat-label">Revenue</p><div class="stat-row"><p class="stat-value">$48.2k</p><p class="stat-delta stat-delta-up">${upIcon}12%</p></div></div></div></article><label class="field">Usage<progress class="progress" value="3" max="5">60%</progress></label>`,
	() => `<label class="field">Project<input class="input input-sm" value="Kallopis"></label><label class="check"><input type="checkbox" role="switch" class="switch" checked> Notifications</label><div class="kp-row"><button type="button" class="btn btn-sm btn-primary">Save</button><button type="button" class="btn btn-sm btn-quiet">Cancel</button></div>`,
	() => `<table class="table table-compact"><tbody>${[['Atlas', 'badge-success', 'Live'], ['Beacon', 'badge-warning', 'Review'], ['Cinder', 'badge-danger', 'Failed']].map(([n, b, l]) => `<tr class="table-row"><th class="table-cell table-primary" scope="row">${n}</th><td class="table-cell"><span class="badge badge-sm badge-dot ${b}">${l}</span></td></tr>`).join('')}</tbody></table>`,
	() => `<div class="alert alert-info" role="status"><div class="alert-body"><p class="alert-title">Deploy ready</p><p class="alert-description">Build #128 passed every check.</p></div></div>`,
	() => `<ul class="list">${[['AL', 'Ada Lovelace', 'Owner'], ['AT', 'Alan Turing', 'Editor'], ['GH', 'Grace Hopper', 'Viewer']].map(([i, n, r]) => `<li class="list-row"><span class="avatar avatar-sm" role="img" aria-label="${n}">${i}</span><div class="list-body"><p class="list-title">${n}</p></div><span class="list-end">${r}</span></li>`).join('')}</ul><div class="kp-row"><label class="chip"><input type="checkbox" class="chip-input" checked>Design</label><label class="chip"><input type="checkbox" class="chip-input">Ops</label></div>`,
];

// 瀑布流的卡片：整套風格、某風格下的單一元件、某風格的單一屬性（色票、圓角、字級）
// 每套風格各出一張風格卡、兩張元件卡、一張屬性卡；元件與屬性依風格順序輪替，避免整頁都是同一種
const SHOWCASE = ['button', 'card', 'alert', 'input', 'tabs', 'table', 'switch', 'progress', 'segmented', 'badge', 'list', 'chip', 'pagination', 'breadcrumb', 'steps'];
const PROPS = ['palette', 'radius', 'type'];
const propHtml = {
	palette: () => `<div class="kp-prop-palette">${['brand', 'info', 'success', 'warning', 'danger'].map((x) => `<span class="kp-prop-chip" style="background:var(--color-${x})"><small>${x}</small></span>`).join('')}</div><div class="kp-prop-palette kp-prop-surfaces">${['surface-raised', 'surface-base', 'surface-tray', 'text-muted', 'text-strong'].map((x) => `<span style="background:var(--color-${x})"></span>`).join('')}</div>`,
	radius: () => `<div class="kp-prop-radius">${['chip', 'control-sm', 'control', 'control-lg', 'surface'].map((x) => `<span style="border-radius:var(--radius-${x})"><small>${x}</small></span>`).join('')}</div>`,
	type: () => `<div class="kp-prop-type">${['title', 'body', 'control', 'secondary', 'caption', 'micro'].map((x) => `<p style="font-size:var(--font-size-${x})"><span>${x}</span>Kallopis 風格 Aa</p>`).join('')}</div>`,
};
let feedCache = null;
function buildFeed() {
	if (feedCache?.lang === lang) return feedCache.items;
	const items = [];
	STYLES.forEach((st, i) => {
		const name = local(st.name);
		items.push({ key: `style:${st.id}`, kind: 'style', style: st, title: name, desc: local(st.desc), tags: ['style', ...st.tags], path: '#/', text: '',
			html: `<span class="badge badge-dot badge-success">${esc(st.id)}</span>${BROWSE_SAMPLES[i % BROWSE_SAMPLES.length]()}<div class="kp-other-swatches"><span style="background:var(--color-surface-raised)"></span><span style="background:var(--color-surface-tray)"></span><span style="background:var(--color-brand)"></span></div>` });
		for (const k of [0, 1]) {
			const c = contracts.find((x) => x.name === SHOWCASE[(i * 2 + k) % SHOWCASE.length]);
			if (!c) continue;
			items.push({ key: `component:${st.id}:${c.name}`, kind: 'component', style: st, title: `${c.title} · ${name}`, desc: local(CATEGORY_NAMES[c.category] ?? { en: c.category, 'zh-Hant': c.category }), tags: ['component', ...st.tags], path: `#/components/${encodeURIComponent(c.name)}`, text: `${c.name} ${c.title} ${c.description}`, html: `<div class="kp-browse-component">${c.example}</div>` });
		}
		// 整個畫面：沿用風格頁的工作區畫面，在瀑布流裡橫跨兩欄
		items.push({ key: `screen:${st.id}`, kind: 'screen', style: st, title: `${t('screenTitle')} · ${name}`, desc: t('screenDesc'), tags: ['screen', ...st.tags], path: '#/', text: 'screen page layout dashboard', span: 2,
			html: repHtml(st).replaceAll('name="rep-view"', `name="browse-rep-${st.id}"`) });
		const prop = PROPS[i % PROPS.length];
		const label = { palette: 'propPalette', radius: 'propRadius', type: 'propType' }[prop];
		items.push({ key: `property:${st.id}:${prop}`, kind: 'property', style: st, title: `${t(label)} · ${name}`, desc: t(`${label}Desc`), tags: ['property', ...st.tags], path: '#/', text: prop, html: propHtml[prop]() });
	});
	// 交錯排列：風格、元件、屬性輪流出現
	const order = { style: 0, screen: 1, component: 2, property: 3 };
	items.sort((a, b) => STYLES.indexOf(a.style) % 3 - STYLES.indexOf(b.style) % 3 || order[a.kind] - order[b.kind] || STYLES.indexOf(a.style) - STYLES.indexOf(b.style));
	feedCache = { lang, items };
	return items;
}

function itemMatches(item, { query, tags }) {
	const q = query.trim().toLowerCase();
	if (q) {
		const s = item.style;
		const text = [item.title, item.desc, item.text, s.id, s.name.en, s.name['zh-Hant'], s.desc.en, s.desc['zh-Hant'], ...item.tags.flatMap((tag) => [tag, TAG_LABELS[tag]?.en, TAG_LABELS[tag]?.['zh-Hant']])].join(' ').toLowerCase();
		if (!q.split(/\s+/).every((w) => text.includes(w))) return false;
	}
	return [...tags].every((tag) => item.tags.includes(tag));
}

// 搜尋框：已選標籤以膠囊顯示在框內；點進框才展開標籤面板，面板內的數字是「加上這個標籤」後會剩幾套
function renderSearchBox() {
	const { draft } = browse;
	const search = document.getElementById('browse-search');
	search.placeholder = draft.tags.size ? '' : t('browseSearch');
	if (search.value !== draft.query) search.value = draft.query;
	search.setAttribute('aria-expanded', String(browse.open));
	document.getElementById('browse-chips').innerHTML = [...draft.tags].map((tag) => `<button type="button" class="kp-tag kp-tag-sm" data-chip="${esc(tag)}" aria-pressed="true" aria-label="${esc(local(TAG_LABELS[tag]))} ×">${esc(local(TAG_LABELS[tag]))}<span aria-hidden="true">×</span></button>`).join('');
	document.getElementById('browse-clear').hidden = draft.tags.size === 0 && !draft.query;
	const panel = document.getElementById('browse-tags');
	panel.hidden = !browse.open;
	document.getElementById('browse-filters').classList.toggle('is-open', browse.open);
	if (!browse.open) return;
	const feed = buildFeed();
	const countWith = (tag) => feed.filter((item) => itemMatches(item, { query: draft.query, tags: new Set([...draft.tags, tag]) })).length;
	panel.innerHTML = TAG_GROUPS.map((g) => `
		<div class="kp-tag-group" role="group" aria-label="${esc(local(g.name))}">
			<span class="kp-tag-group-name">${esc(local(g.name))}</span>
			${Object.entries(g.tags).map(([tag, label]) => {
				const on = draft.tags.has(tag);
				const n = on ? null : countWith(tag);
				return `<button type="button" class="kp-tag" data-tag="${esc(tag)}" aria-pressed="${on}" ${!on && n === 0 ? 'disabled' : ''}>${esc(local(label))}${n === null ? '' : `<small>${n}</small>`}</button>`;
			}).join('')}
		</div>`).join('');
}

function renderDesignPicker(next) {
	browse.next = next;
	hideTip();
	renderSearchBox();
	const { applied } = browse;
	const feed = buildFeed();
	const list = feed.filter((item) => itemMatches(item, applied));
	document.getElementById('browse-count').textContent = t('browseCount', list.length, feed.length);
	document.getElementById('browse-empty').hidden = list.length > 0;
	// 從首頁「使用」選單進來時（#/design/export 等），風格與屬性卡進 Studio 的該頁；元件卡一律開該元件
	const nextPath = STUDIO_PAGES.includes(next) ? `#/${next}` : null;
	const cards = list.map((item, i) => {
		const card = document.createElement('article');
		card.className = `kp-browse-card kp-browse-${item.kind}`;
		if (item.span) card.dataset.span = String(item.span);
		const link = href.studio(item.style.id, item.kind === 'component' ? item.path : nextPath ?? item.path);
		const descId = `browse-desc-${i}`;
		// 卡片只有預覽；名稱、類型、說明與標籤放在跟隨游標的提示框（螢幕閱讀器讀連結名稱與隱藏說明）
		card.innerHTML = `
			<div class="kp-browse-stage" data-browse="${item.style.id}"></div>
			<a class="kp-browse-link" href="${link}" aria-describedby="${descId}"><span class="kp-visually-hidden">${esc(item.title)}</span></a>
			<span class="kp-visually-hidden" id="${descId}">${esc(local(TAG_LABELS[item.kind]))}：${esc(item.desc)}</span>`;
		tipContent.set(card, `
			<span class="kp-browse-kind">${esc(local(TAG_LABELS[item.kind]))}</span>
			<strong class="kp-browse-tip-title">${esc(item.title)}</strong>
			<p>${esc(item.desc)}</p>
			${item.kind === 'style' ? `<div class="kp-browse-card-tags">${item.style.tags.map((tag) => `<span class="kp-tag kp-tag-sm">${esc(local(TAG_LABELS[tag]))}</span>`).join('')}</div>` : ''}`);
		stage(card.querySelector('[data-browse]'), item.style.id, `<div class="kp-browse-sample" inert>${item.html}</div>`);
		return card;
	});
	masonry.set(cards);
}

// 卡片提示框：跟隨游標的垂直位置，優先放在卡片右側（不蓋住目前的卡片），右側放不下就放左側，兩側都不夠才放上下
const tipContent = new WeakMap();
const tipEl = document.getElementById('browse-tip');
let tipCard = null;
function placeTip(card, x, y) {
	const r = card.getBoundingClientRect();
	const w = tipEl.offsetWidth;
	const h = tipEl.offsetHeight;
	const gap = 14;
	const vw = document.documentElement.clientWidth;
	const vh = window.innerHeight;
	const clampY = (v) => Math.min(Math.max(v, 8), vh - h - 8);
	const clampX = (v) => Math.min(Math.max(v, 8), vw - w - 8);
	let left;
	let top;
	if (r.right + gap + w <= vw - 8) [left, top] = [r.right + gap, clampY(y - h / 2)];
	else if (r.left - gap - w >= 8) [left, top] = [r.left - gap - w, clampY(y - h / 2)];
	else if (r.top - gap - h >= 8) [left, top] = [clampX(x - w / 2), r.top - gap - h];
	else [left, top] = [clampX(x - w / 2), Math.min(r.bottom + gap, vh - h - 8)];
	tipEl.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
}
function showTip(card, x, y) {
	if (tipCard !== card) {
		tipCard = card;
		tipEl.innerHTML = tipContent.get(card) ?? '';
		tipEl.hidden = false;
	}
	placeTip(card, x, y);
	tipEl.classList.add('is-shown');
}
function hideTip() {
	tipCard = null;
	tipEl.classList.remove('is-shown');
	tipEl.hidden = true;
}
{
	const grid = document.getElementById('browse-grid');
	grid.addEventListener('pointermove', (e) => {
		const card = e.target.closest('.kp-browse-card');
		if (card && e.pointerType !== 'touch') showTip(card, e.clientX, e.clientY);
		else if (!card) hideTip();
	});
	grid.addEventListener('pointerleave', hideTip);
	grid.addEventListener('focusin', (e) => {
		const card = e.target.closest('.kp-browse-card');
		if (!card) return;
		const r = card.getBoundingClientRect();
		showTip(card, r.left + r.width / 2, r.top + r.height / 2);
	});
	grid.addEventListener('focusout', hideTip);
	window.addEventListener('scroll', () => tipCard && hideTip(), { passive: true });
}

// 卡片預覽完整呈現：樣本以至少「基準寬度」排版，內容更寬就跟著放寬，再以 zoom 等比縮到卡片寬度，
// 所以每張卡的預覽都剛好對齊卡片寬度，不會被裁切。整個畫面以桌面寬度排版
const FIT_BASE = 300;
const FIT_BASE_SCREEN = 1040;
function fitSample(card) {
	const box = card.querySelector('.kp-browse-stage');
	const sample = box?.firstElementChild;
	const avail = box?.clientWidth;
	if (!sample || !avail) return;
	const base = card.classList.contains('kp-browse-screen') ? FIT_BASE_SCREEN : FIT_BASE;
	sample.style.zoom = '';
	sample.style.width = `${Math.max(avail, base)}px`;
	const need = Math.max(avail, base, sample.scrollWidth);
	sample.style.width = `${need}px`;
	sample.style.zoom = need === avail ? '' : String(avail / need);
}

// 瀑布流：依容器寬度決定欄數，卡片依序放進目前最矮的位置，保留由左到右的閱讀順序。
// 卡片以絕對定位擺放，整個畫面的卡片可以橫跨兩欄（放在相鄰兩欄中較高者之下，兩欄一起往下長）
const MASONRY_GAP = 16;
const masonry = {
	cards: [],
	cols: 0,
	width: 0,
	set(cards) {
		this.cards = cards;
		this.cols = 0;
		this.layout();
	},
	layout() {
		const grid = document.getElementById('browse-grid');
		if (!grid || grid.closest('[hidden]')) return;
		// 依頁寬決定欄數：每欄至少約 210px，桌面最多 6 欄
		const width = grid.clientWidth;
		const cols = Math.max(1, Math.min(6, Math.floor((width + MASONRY_GAP) / 226)));
		if (cols === this.cols && width === this.width && grid.childElementCount === this.cards.length) return;
		this.cols = cols;
		this.width = width;
		const colW = (width - MASONRY_GAP * (cols - 1)) / cols;
		const spanOf = (card) => Math.min(cols, Number(card.dataset.span) || 1);
		grid.replaceChildren(...this.cards);
		// 先定好寬度並縮放預覽，量出高度，再逐張放進最矮的位置
		for (const card of this.cards) {
			card.style.width = `${colW * spanOf(card) + MASONRY_GAP * (spanOf(card) - 1)}px`;
			fitSample(card);
		}
		const heights = this.cards.map((card) => card.offsetHeight);
		const tops = Array(cols).fill(0);
		this.cards.forEach((card, i) => {
			const span = spanOf(card);
			let best = 0;
			let bestTop = Infinity;
			for (let c = 0; c + span <= cols; c++) {
				const top = Math.max(...tops.slice(c, c + span));
				if (top < bestTop - 0.5) [best, bestTop] = [c, top];
			}
			card.style.left = `${best * (colW + MASONRY_GAP)}px`;
			card.style.top = `${bestTop}px`;
			for (let c = best; c < best + span; c++) tops[c] = bestTop + heights[i] + MASONRY_GAP;
		});
		grid.style.height = `${Math.max(0, Math.max(...tops) - MASONRY_GAP)}px`;
	},
};
new ResizeObserver(() => masonry.layout()).observe(document.getElementById('browse-grid'));
// 字型載入後寬度會變，重新縮放
document.fonts?.ready.then(() => {
	masonry.width = 0;
	masonry.layout();
});

const copyFilter = (f) => ({ query: f.query, tags: new Set(f.tags) });
function setBrowseOpen(open) {
	if (browse.open === open) return;
	browse.open = open;
	renderSearchBox();
}
// 按「搜尋」或 Enter 套用文字條件並收起標籤面板（標籤點下就已套用）
function applySearch() {
	browse.applied = copyFilter(browse.draft);
	browse.open = false;
	renderDesignPicker(browse.next);
}
document.getElementById('browse-form').addEventListener('submit', (e) => {
	e.preventDefault();
	applySearch();
});
const searchInput = document.getElementById('browse-search');
searchInput.addEventListener('focus', () => setBrowseOpen(true));
searchInput.addEventListener('click', () => setBrowseOpen(true));
searchInput.addEventListener('input', (e) => {
	browse.draft.query = e.target.value;
	browse.open = true;
	renderSearchBox();
});
searchInput.addEventListener('keydown', (e) => {
	// 框內是空的時按 Backspace 移除最後一個標籤
	if (e.key === 'Backspace' && !searchInput.value && browse.draft.tags.size) {
		browse.draft.tags.delete([...browse.draft.tags].pop());
		renderSearchBox();
	}
});
document.getElementById('browse-clear').addEventListener('click', () => {
	browse.draft = { query: '', tags: new Set() };
	applySearch();
	searchInput.focus();
});
const filtersEl = document.getElementById('browse-filters');
filtersEl.addEventListener('click', (e) => {
	const tagBtn = e.target.closest('[data-tag]');
	const chip = e.target.closest('[data-chip]');
	const key = tagBtn?.dataset.tag ?? chip?.dataset.chip;
	if (!key) return;
	if (browse.draft.tags.has(key)) browse.draft.tags.delete(key);
	else browse.draft.tags.add(key);
	// 點標籤立即篩選（交集），面板保持展開方便繼續加選
	browse.applied = copyFilter(browse.draft);
	browse.open = true;
	renderDesignPicker(browse.next);
	searchInput.focus({ preventScroll: true });
});
// 點面板以外或按 Esc 收起面板（未按搜尋的變更保留在框內）
document.addEventListener('pointerdown', (e) => {
	if (browse.open && !filtersEl.contains(e.target)) setBrowseOpen(false);
});
filtersEl.addEventListener('keydown', (e) => {
	if (e.key === 'Escape') setBrowseOpen(false);
});

// ---------- 素材庫 ----------
let libraryDropdown = null;
function renderLibrary(id, category) {
	const style = STYLES.find((s) => s.id === id) ?? STYLES.find((s) => s.id === DEFAULT_STYLE);
	const cat = CATEGORIES.includes(category) ? category : CATEGORIES[0];
	const items = contracts.filter((c) => c.category === cat);
	document.getElementById('library-meta').textContent = `${local(style.name)} · ${t('componentsCount', items.length)}`;
	document.getElementById('library-title').textContent = local(CATEGORY_NAMES[cat]);
	document.getElementById('library-back').href = href.style(style.id);
	const ddConfig = {
		label: t('styleLabel'),
		value: style.id,
		groups: [
			{ label: 'Kallopis', options: STYLES.filter((s) => s.family !== 'master-ui').map((s) => ({ value: s.id, label: local(s.name) })) },
			{ label: 'Master UI', options: STYLES.filter((s) => s.family === 'master-ui').map((s) => ({ value: s.id, label: local(s.name) })) },
		],
		onChange: (id) => { location.hash = href.library(id, cat); },
	};
	if (libraryDropdown) libraryDropdown.update(ddConfig);
	else libraryDropdown = createDropdown(document.getElementById('library-style-select'), ddConfig);
	document.getElementById('library-cat-tabs').innerHTML = CATEGORIES.map((c) => `<a class="mini-tab" href="${href.library(style.id, c)}" aria-selected="${c === cat}">${esc(local(CATEGORY_NAMES[c]))}</a>`).join('');

	const grid = document.getElementById('library-grid');
	grid.innerHTML = items.map((c) => `
		<article class="kp-lib-item" id="lib-${c.name}">
			<header class="kp-lib-head">
				<div><h3>${esc(c.title)}</h3><code>.${esc(rootClassOf(c.name))}</code>${c.script === 'required' ? `<span class="kp-lib-tag">${esc(t('needsScript'))}</span>` : c.script === 'optional' ? `<span class="kp-lib-tag soft">${esc(t('optionalScript'))}</span>` : ''}</div>
				<div class="kp-lib-actions"><button type="button" class="klp-btn" data-copy="${esc(c.name)}">${esc(t('copyHtml'))}</button><a class="klp-btn" href="${href.studio(style.id, `#/components/${encodeURIComponent(c.name)}`)}">${esc(t('openInStudio'))}</a></div>
			</header>
			<p class="kp-lib-desc">${esc(c.description)}</p>
			<div class="kp-stage kp-lib-stage" data-lib="${esc(c.name)}"></div>
		</article>`).join('');
	for (const el of grid.querySelectorAll('[data-lib]')) stage(el, style.id, contracts.find((c) => c.name === el.dataset.lib).example);
	for (const btn of grid.querySelectorAll('[data-copy]')) {
		btn.addEventListener('click', async () => {
			try {
				await navigator.clipboard.writeText(contracts.find((c) => c.name === btn.dataset.copy).example);
				btn.textContent = t('copied');
				setTimeout(() => { btn.textContent = t('copyHtml'); }, 1200);
			} catch {
				// 剪貼簿被拒時不做事
			}
		});
	}
}

// ---------- 路由 ----------
function parseRoute() {
	const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
	if (parts[0] === 'design') return { view: 'design', next: parts[1] };
	if (parts[0] === 'styles' && parts[1]) return parts[2] ? { view: 'library', id: parts[1], cat: parts[2] } : { view: 'style', id: parts[1] };
	return { view: 'home' };
}

let lastView = null;
function render() {
	const r = parseRoute();
	for (const pane of document.querySelectorAll('.view-pane')) pane.hidden = pane.id !== `view-${r.view}`;
	navMenuBtns.forEach((btn) => {
		const current = btn.dataset.menu === (r.view === 'design' ? 'design' : 'home');
		btn.setAttribute('aria-current', current ? 'page' : 'false');
	});
	if (r.view === 'style') renderStylePage(r.id);
	if (r.view === 'library') renderLibrary(r.id, r.cat);
	if (r.view === 'home') renderMasterCards();
	if (r.view === 'design') renderDesignPicker(r.next);
	closeMegaMenu();
	if (lastView !== null) window.scrollTo({ top: 0, behavior: 'smooth' });
	lastView = r.view;
}

// ---------- 外框：語言、日夜、Mega 選單、Hero 光暈（沿用舊站行為） ----------
const rootEl = document.documentElement;
const langToggleLabel = document.getElementById('lang-toggle-label');
const toggleBtn = document.getElementById('global-mode-toggle');

function applyLanguage(next) {
	lang = next;
	rootEl.lang = next;
	rootEl.dataset.klpLang = next;
	langToggleLabel.textContent = t('langBadge');
	for (const node of document.querySelectorAll('[data-i18n]')) {
		const v = (i18n[lang] ?? i18n.en)[node.dataset.i18n];
		if (typeof v === 'string') node.textContent = v;
	}
	render();
}
document.getElementById('lang-toggle-btn').addEventListener('click', () => applyLanguage(lang === 'en' ? 'zh-Hant' : 'en'));

function applyMode(next) {
	mode = next;
	rootEl.dataset.klpMode = next;
	toggleBtn.setAttribute('aria-checked', String(next === 'dark'));
	for (const canvas of document.querySelectorAll('.rep-canvas[data-klp-mode]')) canvas.dataset.klpMode = next;
	syncModes();
}
toggleBtn.addEventListener('click', () => {
	const next = mode === 'light' ? 'dark' : 'light';
	if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return applyMode(next);
	const rect = toggleBtn.getBoundingClientRect();
	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;
	const end = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
	document.startViewTransition(() => applyMode(next)).ready.then(() => {
		rootEl.animate(
			{ clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${end}px at ${cx}px ${cy}px)`] },
			{ duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
		);
	});
});

const topbarEl = document.getElementById('site-topbar');
const navMenuBtns = [...document.querySelectorAll('.topbar-nav button[data-menu]')];
const megaPanels = [...document.querySelectorAll('.mega-panel[data-panel]')];
let openMenuKey = null;
let closeTimer = null;
function openMegaMenu(key) {
	clearTimeout(closeTimer);
	openMenuKey = key;
	megaPanels.forEach((p) => { p.hidden = p.dataset.panel !== key; });
	navMenuBtns.forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.menu === key)));
	requestAnimationFrame(() => topbarEl.classList.add('expanded'));
}
function closeMegaMenu() {
	openMenuKey = null;
	topbarEl.classList.remove('expanded');
	navMenuBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
	clearTimeout(closeTimer);
	closeTimer = setTimeout(() => { if (!openMenuKey) megaPanels.forEach((p) => { p.hidden = true; }); }, 290);
}
navMenuBtns.forEach((btn) => {
	// 「設計」不展開選單，點了先選範本再進 Studio
	const open = () => (btn.hasAttribute('data-direct') ? closeMegaMenu() : openMegaMenu(btn.dataset.menu));
	btn.addEventListener('mouseenter', open);
	btn.addEventListener('focus', open);
	btn.addEventListener('click', () => {
		if (btn.dataset.menu === 'home') location.hash = '#/';
		// 「設計」先到範本選擇頁，選好風格才進 Studio；元件預覽要從主頁的風格卡片進入
		if (btn.dataset.menu === 'design') location.hash = '#/design';
	});
});
topbarEl.addEventListener('mouseleave', closeMegaMenu);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMegaMenu(); });
document.addEventListener('click', (e) => { if (!topbarEl.contains(e.target)) closeMegaMenu(); });

const heroBoxEl = document.getElementById('hero-top');
if (heroBoxEl) {
	let tx = 0, ty = 0, cx = 0, cy = 0, tpx = 50, tpy = 42, cpx = 50, cpy = 42, raf = null;
	const tick = () => {
		cx += (tx - cx) * 0.1; cy += (ty - cy) * 0.1; cpx += (tpx - cpx) * 0.12; cpy += (tpy - cpy) * 0.12;
		heroBoxEl.style.setProperty('--mx', cx.toFixed(4));
		heroBoxEl.style.setProperty('--my', cy.toFixed(4));
		heroBoxEl.style.setProperty('--cursor-x', `${cpx.toFixed(2)}%`);
		heroBoxEl.style.setProperty('--cursor-y', `${cpy.toFixed(2)}%`);
		raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 || Math.abs(tpx - cpx) > 0.05 ? requestAnimationFrame(tick) : null;
	};
	addEventListener('pointermove', (e) => {
		const rect = heroBoxEl.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
		const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
		tx = (nx - 0.5) * 2; ty = (ny - 0.5) * 2; tpx = nx * 100; tpy = ny * 100;
		raf ??= requestAnimationFrame(tick);
	}, { passive: true });
	heroBoxEl.addEventListener('pointerleave', () => { tx = 0; ty = 0; tpx = 50; tpy = 42; raf ??= requestAnimationFrame(tick); });
}

// 導向：站內錨點、風格頁、Studio 與外部連結
document.addEventListener('click', (e) => {
	const jump = e.target.closest('[data-jump-home]');
	if (jump) {
		const target = jump.dataset.jumpHome;
		if (parseRoute().view !== 'home') location.hash = '#/';
		requestAnimationFrame(() => document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' }));
		return closeMegaMenu();
	}
	const open = e.target.closest('[data-open-preview], .style-grid-card[data-theme-id]');
	if (open) {
		location.hash = href.style(open.dataset.openPreview ?? open.dataset.themeId);
		return;
	}
	const link = e.target.closest('[data-href]');
	if (link) {
		e.preventDefault();
		if (link.hasAttribute('data-external')) window.open(link.dataset.href, '_blank', 'noopener');
		else location.href = link.dataset.href;
	}
});
for (const id of ['header-preview-btn', 'hero-open-style-btn']) {
	document.getElementById(id)?.addEventListener('click', () => { location.hash = '#/design'; });
}
document.getElementById('brand-home-btn').addEventListener('click', () => { location.hash = '#/'; });
document.getElementById('footer-back-top')?.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); });

addEventListener('hashchange', render);
updateCounts();
// 預設淺色；只跟隨站內的日夜切換，不跟系統設定
applyMode('light');
applyLanguage(navigator.language?.startsWith('zh') ? 'zh-Hant' : 'en');
