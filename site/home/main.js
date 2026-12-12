// 公開站台：沿用舊版 github.io 的外框（玻璃頂列、Mega 選單、語言與日夜切換、Hero 光暈、風格網格），
// 所有元件預覽改用 master-ui 的 HTML/CSS 元件，配色與元件值逐一來自 kit/themes 的設計包。
// 路由（hash，GitHub Pages 不需伺服器改寫）：#/ 主頁、#/design 設計頁。舊的 #/styles/<id>（風格頁、素材庫）已移除，改導向該風格的 Studio。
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
import { fontWatcher, onFontsLoaded, packageFamilies } from '../shared/fonts.js';
import { hasScreen, screenHtml, screenTitle } from '../shared/screens/index.js';
import { icon } from '../shared/screens/ui.js';
import { planMasonry, seededRandom, shuffle, spreadOrder } from './masonry.js';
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
		browseCount: (n, total) => n === total ? `Showing all ${total} cards` : `${n} of ${total} cards`, propPalette: 'Palette', propRadius: 'Corner radius', propType: 'Type scale', propPaletteDesc: 'Brand, status and surface colors.', propRadiusDesc: 'Chip, control and surface corners.', propTypeDesc: 'From micro labels to titles.', browseEmptyTitle: 'Nothing matches', screenTitle: 'Whole screen',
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
		mUsageSkills: 'AI Skills', mUsageSkillsDesc: '讓寫程式的代理留在 Kit 規範內的規則',
		mUsageRef: '參考文件', mUsageRefDesc: '在 Studio 查看元件規格、class 與 token',
		headerCta: '開啟 Studio', heroCta: '開啟 Studio',
		heroSubtitle: '一組純 HTML/CSS 元件，多種設計風格。先在這裡預覽每一套風格，再到 Studio 調整並匯出。',
		block3CompTitle: '元件素材庫', block3CompBody: '點開類別即可看到此風格下的全部元件。',
		variantLabel: '變體', editInStudio: '在 Studio 編輯 ↗', exportStyle: '匯出 Kit ↗',
		styleTokensTitle: '風格 Token', styleTokensNote: '這裡的每個值都來自此風格的設計包。到 Studio 修改後即可匯出。',
		editTokensBtn: '在 Studio 編輯 Token ↗', backStyleBtn: '← 回到風格', styleLabel: '風格',
		browseTitle: '所有風格', browseSearch: '搜尋名稱、用途或質感', browseClear: '清除', browseSubmit: '搜尋',
		browseCount: (n, total) => n === total ? `顯示全部 ${total} 張卡片` : `${n} / ${total} 張卡片`, propPalette: '色票', propRadius: '圓角', propType: '字級', propPaletteDesc: '主色、狀態色與表面色。', propRadiusDesc: '標籤、控制項與容器的圓角。', propTypeDesc: '從最小標籤到標題的字級階層。', browseEmptyTitle: '沒有符合的卡片', screenTitle: '整個畫面',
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
const styleCss = (pkg) => scopedThemeCss(pkg, `[data-kp-style="${pkg.id}"]`);

const styleSheet = document.createElement('style');
styleSheet.id = 'kp-styles';
styleSheet.textContent = STYLES.filter((s) => packages[s.id]).map((s) => styleCss(packages[s.id])).join('');
document.head.append(styleSheet);

// 預覽容器：套上風格與明暗，掛上 master-ui 行為；舊的行為先解除
const detachers = new WeakMap();
const fonts = fontWatcher((id) => packages[id]);
function stage(el, styleId, html) {
	detachers.get(el)?.();
	el.dataset.kpStyle = styleId;
	el.dataset.kpMode = mode;
	el.innerHTML = html;
	detachers.set(el, attach(el));
	fonts.observe(el);
}
function syncModes() {
	for (const el of document.querySelectorAll('[data-kp-style]')) el.dataset.kpMode = mode;
	// 設計頁快取的卡片篩選掉時不在頁面上，重新放回時才同步（見 browseCard）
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
const href = {
	studio: (id, path = '#/') => `${STUDIO}?style=${encodeURIComponent(id)}${path}`,
};

// ---------- 設計頁：所有風格的瀏覽頁（瀑布流＋搜尋＋標籤篩選） ----------
// 點卡片以該風格為範本進入 Studio（?style=<id>）；Studio 只有一頁（風格面板＋全部元件），元件卡會捲到該元件
const STUDIO_PAGES = [];
const TAG_LABELS = Object.assign({}, ...TAG_GROUPS.map((g) => g.tags));
// applied 是目前套用的條件；draft 是搜尋框裡還沒按「搜尋」的條件。標籤一律取交集
const browse = { applied: { query: '', tags: new Set() }, draft: { query: '', tags: new Set() }, open: false, next: undefined };

// 每張卡的縮圖輪流用不同高度的樣本，讓瀑布流有高低錯落
const upIcon = icon('up');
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
// 每次重新整理換一個 seed：卡片順序、出現哪幾張整個畫面、大卡的位置都跟著變；同一次瀏覽中切換語言或篩選不會重新洗牌
const FEED_SEED = crypto.getRandomValues(new Uint32Array(1))[0];
let feedCache = null;
function buildFeed() {
	if (feedCache?.lang === lang) return feedCache.items;
	const rand = seededRandom(FEED_SEED);
	const withScreen = STYLES.filter((st) => hasScreen(st.id)).map((st) => st.id);
	const screenPicks = new Set(shuffle(withScreen, rand).slice(0, Math.ceil(withScreen.length / 3)));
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
		// 整個畫面：這套風格自己的大型畫面（shared/screens），在瀑布流裡橫跨兩欄；每次重新整理依 seed 挑約三分之一的風格出一張，避免整頁都是大卡
		if (screenPicks.has(st.id)) items.push({ key: `screen:${st.id}`, kind: 'screen', style: st, title: `${t('screenTitle')} · ${name}`, desc: screenTitle(st.id, lang), tags: ['screen', ...st.tags], path: '#/', text: `screen page layout ${screenTitle(st.id, 'en')} ${screenTitle(st.id, 'zh-Hant')}`, span: 2,
			html: screenHtml(st.id, lang, 'browse') });
		const prop = PROPS[i % PROPS.length];
		const label = { palette: 'propPalette', radius: 'propRadius', type: 'propType' }[prop];
		items.push({ key: `property:${st.id}:${prop}`, kind: 'property', style: st, title: `${t(label)} · ${name}`, desc: t(`${label}Desc`), tags: ['property', ...st.tags], path: '#/', text: prop, html: propHtml[prop]() });
	});
	// 依 seed 洗牌：相鄰兩張不同種類、不同風格；整個畫面平均穿插在單欄卡之間（實際位置由 planMasonry 決定）
	const singles = spreadOrder(items.filter((x) => x.kind !== 'screen'), rand, { kind: (x) => x.kind, group: (x) => x.style.id });
	const wides = shuffle(items.filter((x) => x.kind === 'screen'), rand);
	const at = wides.map((_, k) => Math.floor((singles.length * (k + 1)) / (wides.length + 1)));
	items.length = 0;
	singles.forEach((x, k) => {
		wides.forEach((w, j) => at[j] === k && items.push(w));
		items.push(x);
	});
	// 篩選時只比對預先算好的小寫文字與標籤集合，不在每次點標籤時重組字串
	for (const item of items) {
		const s = item.style;
		item.search = [item.title, item.desc, item.text, s.id, s.name.en, s.name['zh-Hant'], s.desc.en, s.desc['zh-Hant'], ...item.tags.flatMap((tag) => [tag, TAG_LABELS[tag]?.en, TAG_LABELS[tag]?.['zh-Hant']])].join(' ').toLowerCase();
		item.tagSet = new Set(item.tags);
	}
	feedCache = { lang, items };
	return items;
}

function itemMatches(item, { query, tags }) {
	const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
	if (!words.every((w) => item.search.includes(w))) return false;
	for (const tag of tags) if (!item.tagSet.has(tag)) return false;
	return true;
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
	// 標籤一律取交集，所以「加上這個標籤後剩幾張」就是目前符合的卡片裡帶有這個標籤的張數：掃一次就全部算好
	const counts = new Map();
	for (const item of buildFeed()) {
		if (!itemMatches(item, draft)) continue;
		for (const tag of item.tagSet) counts.set(tag, (counts.get(tag) ?? 0) + 1);
	}
	const countWith = (tag) => counts.get(tag) ?? 0;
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

// 設計頁的卡片只建一次：同一種語言下以卡片 key 快取，篩選只是挑出要顯示的卡片重新排位置，
// 不重建 DOM、不重新掛 master-ui 行為。進 Studio 的連結依 next 不同，放回頁面時才更新
const browseCards = new Map();
function browseCard(item, next) {
	const cacheKey = `${lang}:${item.key}`;
	let card = browseCards.get(cacheKey);
	if (!card) {
		card = document.createElement('article');
		card.className = `kp-browse-card kp-browse-${item.kind}`;
		if (item.span) card.dataset.span = String(item.span);
		const descId = `browse-desc-${browseCards.size}`;
		// 卡片只有預覽；名稱、類型、說明與標籤放在跟隨游標的提示框（螢幕閱讀器讀連結名稱與隱藏說明）
		card.innerHTML = `
			<div class="kp-browse-stage" data-browse="${item.style.id}"></div>
			<a class="kp-browse-link" aria-describedby="${descId}"><span class="kp-visually-hidden">${esc(item.title)}</span></a>
			<span class="kp-visually-hidden" id="${descId}">${esc(local(TAG_LABELS[item.kind]))}：${esc(item.desc)}</span>`;
		tipContent.set(card, `
			<span class="kp-browse-kind">${esc(local(TAG_LABELS[item.kind]))}</span>
			<strong class="kp-browse-tip-title">${esc(item.title)}</strong>
			<p>${esc(item.desc)}</p>
			${item.kind === 'style' ? `<div class="kp-browse-card-tags">${item.style.tags.map((tag) => `<span class="kp-tag kp-tag-sm">${esc(local(TAG_LABELS[tag]))}</span>`).join('')}</div>` : ''}`);
		stage(card.querySelector('[data-browse]'), item.style.id, `<div class="kp-browse-sample" inert>${item.html}</div>`);
		browseCards.set(cacheKey, card);
	}
	// 從首頁「使用」選單進來時（#/design/export 等），風格與屬性卡進 Studio 的該頁；元件卡一律開該元件
	const nextPath = STUDIO_PAGES.includes(next) ? `#/${next}` : null;
	const link = href.studio(item.style.id, item.kind === 'component' ? item.path : nextPath ?? item.path);
	const a = card.querySelector('.kp-browse-link');
	if (a.getAttribute('href') !== link) a.setAttribute('href', link);
	// 篩選掉的卡片不在頁面上，日夜切換時不會被 syncModes 找到，放回來時補上
	const box = card.firstElementChild;
	if (box.dataset.kpMode !== mode) box.dataset.kpMode = mode;
	return card;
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
	masonry.set(list.map((item) => browseCard(item, next)));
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

// 卡片預覽完整呈現：樣本以至少「基準寬度」排版，量出內容實際伸到的最右邊（加上右側留白），
// 再以 zoom 等比縮到卡片寬度，所以左右留白一樣寬、內容不會貼邊或被裁切。整個畫面以桌面寬度排版
const FIT_BASE = 300;
const FIT_BASE_SCREEN = 1040;
// 內容實際伸到的最右邊（相對樣本左緣）。會捲動或裁切的容器只算容器本身，不算被它裁掉的內容
function contentRight(sample) {
	const left = sample.getBoundingClientRect().left;
	let right = 0;
	const walk = (el) => {
		for (const child of el.children) {
			const r = child.getBoundingClientRect();
			if (r.width > 1 && r.height > 0) right = Math.max(right, r.right - left);
			const ox = getComputedStyle(child).overflowX;
			if (ox === 'visible') walk(child);
		}
	};
	walk(sample);
	return right;
}

// 量測一批卡片在指定寬度下的縮放與自然高度。讀寫分批：先全部寫、再全部讀，
// 一批卡片不論幾張都只觸發三次排版（逐張「寫了就讀」會讓瀏覽器每張卡重排一次整頁）
function measureCards(jobs) {
	if (!jobs.length) return;
	const sampleOf = (card) => card.querySelector('.kp-browse-stage')?.firstElementChild;
	for (const { card, width } of jobs) {
		card.classList.remove('is-placed');
		card.style.height = '';
		card.style.width = `${width}px`;
		const sample = sampleOf(card);
		if (sample) sample.style.zoom = '';
	}
	const avails = jobs.map(({ card }) => card.querySelector('.kp-browse-stage')?.clientWidth ?? 0);
	jobs.forEach(({ card }, i) => {
		const sample = sampleOf(card);
		const base = card.classList.contains('kp-browse-screen') ? FIT_BASE_SCREEN : FIT_BASE;
		if (sample && avails[i]) sample.style.width = `${Math.max(avails[i], base)}px`;
	});
	const needs = jobs.map(({ card }, i) => {
		const sample = sampleOf(card);
		if (!sample || !avails[i]) return 0;
		const base = card.classList.contains('kp-browse-screen') ? FIT_BASE_SCREEN : FIT_BASE;
		const padRight = parseFloat(getComputedStyle(sample).paddingRight) || 0;
		return Math.max(avails[i], base, Math.ceil(contentRight(sample) + padRight));
	});
	jobs.forEach(({ card }, i) => {
		const sample = sampleOf(card);
		if (!sample || !needs[i]) return;
		sample.style.width = `${needs[i]}px`;
		sample.style.zoom = needs[i] === avails[i] ? '' : String(avails[i] / needs[i]);
	});
	jobs.forEach((job, i) => {
		const sample = sampleOf(job.card);
		job.fit = { width: job.width, sampleWidth: sample?.style.width ?? '', zoom: sample?.style.zoom ?? '', h: job.card.offsetHeight };
	});
}
// 套用量好的寬度與縮放：只寫不讀
function applyFit(card, fit) {
	card.style.width = `${fit.width}px`;
	const sample = card.querySelector('.kp-browse-stage')?.firstElementChild;
	if (sample) {
		sample.style.width = fit.sampleWidth;
		sample.style.zoom = fit.zoom;
	}
}

// 瀑布流：依容器寬度決定欄數；每張卡的高度先對齊固定格距，擺放規則在 masonry.js（純函式，有測試量過）：
// 卡片上方一律緊貼上一張、不留白；整個畫面的跨欄卡只放在兩欄剛好等高的位置，彼此錯開、不會擠在一起
// 效能：每張卡在同一欄寬下只量一次（fits 快取，欄寬或字型改變才重量），篩選時只量新出現的卡片，
// 其餘直接用快取的高度交給 planMasonry，最後一次寫入位置，不再讀排版
const MASONRY_GAP = 16;
const MASONRY_UNIT = 32;
const masonry = {
	cards: [],
	cols: 0,
	width: 0,
	version: 0,
	laidOut: -1,
	// card → Map(欄寬 → { narrow, wide })：在該欄寬下量好的一欄寬與跨欄寬
	fits: new WeakMap(),
	set(cards) {
		this.cards = cards;
		this.version++;
		this.layout();
	},
	invalidate() {
		this.fits = new WeakMap();
		this.width = 0;
		this.layout();
	},
	// 只丟掉這些卡片量過的尺寸（例如它們的字型剛載好），重新排版時只重量這幾張
	refit(cards) {
		let shown = false;
		for (const card of cards) {
			if (!this.fits.delete(card)) continue;
			if (this.cards.includes(card)) shown = true;
		}
		if (!shown) return;
		this.version++;
		this.layout();
	},
	layout() {
		const grid = document.getElementById('browse-grid');
		if (!grid || grid.closest('[hidden]')) return;
		// 依頁寬決定欄數：每欄至少約 210px，桌面最多 6 欄
		const width = grid.clientWidth;
		const cols = Math.max(1, Math.min(6, Math.floor((width + MASONRY_GAP) / 226)));
		if (cols === this.cols && width === this.width && this.laidOut === this.version) return;
		this.cols = cols;
		this.width = width;
		this.laidOut = this.version;
		const colW = (width - MASONRY_GAP * (cols - 1)) / cols;
		const spanOf = (card) => Math.min(cols, Number(card.dataset.span) || 1);
		const spanW = (span) => colW * span + MASONRY_GAP * (span - 1);
		// 卡片先放進格線（還沒量過的卡要在頁面上才量得到）
		const current = grid.children;
		if (current.length !== this.cards.length || this.cards.some((c, i) => current[i] !== c)) grid.replaceChildren(...this.cards);
		// 只量這個欄寬下還沒量過的卡片；跨欄卡另外量一次一欄寬的高度，真的找不到等高位置時改成一欄呈現
		// 每個欄寬各存一份：篩選後頁面變短、捲軸出現或消失讓欄寬來回變動時，不必整批重量
		const fitOf = (card) => {
			let byWidth = this.fits.get(card);
			if (!byWidth) this.fits.set(card, (byWidth = new Map()));
			let f = byWidth.get(colW);
			if (!f) byWidth.set(colW, (f = {}));
			return f;
		};
		const narrowJobs = [];
		const wideJobs = [];
		for (const card of this.cards) {
			const f = fitOf(card);
			const span = spanOf(card);
			if (span > 1 && !f.narrow) narrowJobs.push({ card, width: spanW(1), f });
			if (!f.wide) wideJobs.push({ card, width: spanW(span), f, span });
		}
		measureCards(narrowJobs);
		for (const j of narrowJobs) j.f.narrow = j.fit;
		measureCards(wideJobs);
		for (const j of wideJobs) j.f.wide = j.fit;
		const measured = this.cards.map((card) => {
			const f = fitOf(card);
			const span = spanOf(card);
			return { h: f.wide.h, span, hNarrow: span > 1 ? f.narrow.h : undefined };
		});
		const plan = planMasonry(measured, { cols, gap: MASONRY_GAP, unit: MASONRY_UNIT, seed: FEED_SEED });
		// 依擺放順序排 DOM，鍵盤 Tab 的順序和畫面上由上而下一致
		const ordered = plan.order.map((i) => this.cards[i]);
		if (ordered.some((c, i) => current[i] !== c)) grid.replaceChildren(...ordered);
		plan.cards.forEach((p, i) => {
			const card = this.cards[i];
			const f = fitOf(card);
			applyFit(card, p.narrowed ? f.narrow : f.wide);
			card.style.left = `${p.col * (colW + MASONRY_GAP)}px`;
			card.style.top = `${p.top}px`;
			card.style.height = `${p.h}px`;
			// 位置與高度固定後，畫面外的卡片交給瀏覽器略過繪製（content-visibility）
			card.classList.add('is-placed');
		});
		grid.style.height = `${plan.height}px`;
	},
};
new ResizeObserver(() => masonry.layout()).observe(document.getElementById('browse-grid'));
// 字型載入後寬度會變，重新縮放
document.fonts?.ready.then(() => masonry.invalidate());
// 風格字型在卡片捲進畫面附近才下載，晚於第一次 ready；字型檔載好時只重量用到這些字族的卡片，
// 否則卡片仍用備用字型量到的縮放，較寬的字型會讓預覽右側被切掉
const stylesByFamily = new Map();
for (const s of STYLES) {
	for (const family of packageFamilies(packages[s.id])) {
		if (!stylesByFamily.has(family)) stylesByFamily.set(family, new Set());
		stylesByFamily.get(family).add(s.id);
	}
}
onFontsLoaded((families) => {
	const ids = new Set();
	for (const family of families) for (const id of stylesByFamily.get(family) ?? []) ids.add(id);
	if (!ids.size) return;
	const hit = [];
	for (const card of browseCards.values()) if (ids.has(card.firstElementChild?.dataset.kpStyle)) hit.push(card);
	masonry.refit(hit);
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

// ---------- 路由 ----------
function parseRoute() {
	const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
	if (parts[0] === 'design') return { view: 'design', next: parts[1] };
	// 舊網址：風格頁與素材庫已移除，直接開該風格的 Studio
	if (parts[0] === 'styles' && parts[1]) return { view: 'studio', id: parts[1] };
	return { view: 'home' };
}

let lastRoute = null;
function render() {
	const r = parseRoute();
	if (r.view === 'studio') {
		location.replace(href.studio(STYLES.some((s) => s.id === r.id) ? r.id : DEFAULT_STYLE));
		return;
	}
	for (const pane of document.querySelectorAll('.view-pane')) pane.hidden = pane.id !== `view-${r.view}`;
	navMenuBtns.forEach((btn) => {
		const current = btn.dataset.menu === (r.view === 'design' ? 'design' : 'home');
		btn.setAttribute('aria-current', current ? 'page' : 'false');
	});
	if (r.view === 'home') renderMasterCards();
	if (r.view === 'design') renderDesignPicker(r.next);
	closeMegaMenu();
	// 換頁才回到頂端；切換語言或日夜只重畫目前頁面，捲動位置不動
	const route = location.hash || '#/';
	if (lastRoute !== null && route !== lastRoute) window.scrollTo({ top: 0, behavior: 'smooth' });
	lastRoute = route;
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
	// 重畫會換掉頁面內容，先記住捲動位置再放回去
	const y = scrollY;
	render();
	if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' });
}
document.getElementById('lang-toggle-btn').addEventListener('click', () => applyLanguage(lang === 'en' ? 'zh-Hant' : 'en'));

// 日夜狀態存在 localStorage，主頁、設計頁與 Studio 共用同一個值，換頁不會跑掉
const MODE_KEY = 'kallopis-mode';
const storedMode = () => {
	try {
		const v = localStorage.getItem(MODE_KEY);
		return v === 'dark' || v === 'light' ? v : null;
	} catch {
		return null;
	}
};
function applyMode(next) {
	mode = next;
	try {
		localStorage.setItem(MODE_KEY, next);
	} catch {
		// 無法寫入（隱私模式）時只影響這一頁
	}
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
		location.href = href.studio(open.dataset.openPreview ?? open.dataset.themeId);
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
// 預設淺色；只跟隨站內的日夜切換（含其他頁面切過的狀態），不跟系統設定
applyMode(storedMode() ?? 'light');
// 從 Studio 按上一頁回來時，頁面可能直接從快取還原，補上在 Studio 切過的日夜
addEventListener('pageshow', (e) => {
	const m = storedMode();
	if (e.persisted && m && m !== mode) applyMode(m);
});
applyLanguage(navigator.language?.startsWith('zh') ? 'zh-Hant' : 'en');
