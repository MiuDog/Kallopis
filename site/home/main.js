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
import { ensureFonts, fontWatcher, onFontsLoaded, packageFamilies } from '../shared/fonts.js';
import { screenHtml } from '../shared/screens/index.js';
import { TRAIT_GROUPS, applyTraits, encodeTraits, rankStyles } from '../shared/traits.js';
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
		browseTitle: 'Build your style pack', browseClear: 'Clear', browseMore: 'Show more', browsePicker: 'Core styles',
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
		browseTitle: '搭建你的風格包', browseClear: '清除', browseMore: '顯示更多', browsePicker: '核心樣式',
		openInStudio: '在 Studio 開啟 ↗', copyHtml: '複製 HTML', copied: '已複製', needsScript: '需要 behaviors.js', optionalScript: '可選腳本',
		componentsCount: (n) => `${n} 個元件`, baseLabel: (b) => `基準 · ${b}`,
		masterCardDomain: '原始外觀', masterUiName: 'Master UI',
		footerIndexJson: 'Token 清單 JSON ↗',
	},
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
// 設計頁套上核心樣式的卡片用 pick-<id>，字型取套用後的設計包
const fonts = fontWatcher((key) => (key?.startsWith('pick-') ? pickedPackage(key.slice(5)) : packages[key]));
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
	// 設計頁快取的卡片不在頁面上時，重新放回時才同步（見 browseCard）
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

// ---------- 設計頁：先挑核心樣式，再從內建風格找出最相符的範例 ----------
// 挑樣式（圓角、間距、邊框、色調、字級、字型；每組單選，再點一次取消）→ 下方四欄列出相符的風格，最相符的在前，
// 每張都先套上挑好的樣式再呈現 → 點一張就帶著同樣的樣式進 Studio 調細節（studio/?style=<id>&traits=<清單>）。
// 規則在 shared/traits.js（純函式，有 test/traits.test.ts）；卡片是該風格的整個畫面（shared/screens）。
const STUDIO_PAGES = [];
const TAG_LABELS = Object.assign({}, ...TAG_GROUPS.map((g) => g.tags));
const PAGE_SIZE = 12;
const browse = { picks: {}, shown: PAGE_SIZE, next: undefined };
const builtinPackages = STYLES.map((s) => packages[s.id]).filter(Boolean);
const styleInfo = new Map(STYLES.map((s) => [s.id, s]));

// 套上樣式後的設計包與局部 CSS（data-kp-style="pick-<id>"）。同一組樣式下每套風格只算一次
const pickSheet = document.createElement('style');
pickSheet.id = 'kp-picks';
document.head.append(pickSheet);
const pickCache = { key: null, pkgs: new Map(), css: new Map() };
const picksKey = () => encodeTraits(browse.picks);
// 換了樣式就丟掉上一組樣式算好的設計包與 CSS
function freshPicks() {
	if (pickCache.key !== picksKey()) Object.assign(pickCache, { key: picksKey(), pkgs: new Map(), css: new Map() });
}
function pickedPackage(id) {
	freshPicks();
	let pkg = pickCache.pkgs.get(id);
	if (!pkg) pickCache.pkgs.set(id, (pkg = applyTraits(packages[id], browse.picks)));
	return pkg;
}
// 卡片容器的風格鍵：沒挑樣式時直接用原本的風格 CSS
const stageKey = (id) => (picksKey() ? `pick-${id}` : id);
function syncPickCss(ids) {
	if (!picksKey()) {
		if (pickSheet.textContent) pickSheet.textContent = '';
		return;
	}
	freshPicks();
	for (const id of ids) {
		if (!pickCache.css.has(id)) pickCache.css.set(id, scopedThemeCss(pickedPackage(id), `[data-kp-style="pick-${id}"]`));
	}
	const css = [...pickCache.css.values()].join('');
	if (pickSheet.textContent !== css) pickSheet.textContent = css;
}

// 挑樣式列：每組一排，組名＋選項
function renderTraitPicker() {
	const picker = document.getElementById('trait-picker');
	picker.innerHTML = `${TRAIT_GROUPS.map((g) => `
		<div class="kp-tag-group" role="group" aria-label="${esc(local(g.name))}">
			<span class="kp-tag-group-name">${esc(local(g.name))}</span>
			${g.options.map((o) => `<button type="button" class="kp-tag" data-group="${g.id}" data-option="${o.id}" aria-pressed="${browse.picks[g.id] === o.id}">${esc(local(o.name))}</button>`).join('')}
		</div>`).join('')}
		<button type="button" class="kp-trait-clear" data-trait-clear ${picksKey() ? '' : 'hidden'}>${esc(t('browseClear'))}</button>`;
}

// 卡片只建一次（同一種語言下以風格 id 快取）：換樣式只改容器的風格鍵與進 Studio 的連結，不重建畫面
const browseCards = new Map();
function browseCard(st, next) {
	const cacheKey = `${lang}:${st.id}`;
	let card = browseCards.get(cacheKey);
	if (!card) {
		card = document.createElement('article');
		card.className = 'kp-browse-card';
		const name = local(st.name);
		const descId = `browse-desc-${browseCards.size}`;
		// 卡片只有預覽；名稱、說明與標籤放在跟隨游標的提示框（螢幕閱讀器讀連結名稱與隱藏說明）
		card.innerHTML = `
			<div class="kp-browse-stage" data-browse="${st.id}"></div>
			<a class="kp-browse-link" aria-describedby="${descId}"><span class="kp-visually-hidden">${esc(name)}</span></a>
			<span class="kp-visually-hidden" id="${descId}">${esc(local(st.desc))}</span>`;
		tipContent.set(card, `
			<strong class="kp-browse-tip-title">${esc(name)}</strong>
			<p>${esc(local(st.desc))}</p>
			<div class="kp-browse-card-tags">${st.tags.map((tag) => `<span class="kp-tag kp-tag-sm">${esc(local(TAG_LABELS[tag]))}</span>`).join('')}</div>`);
		stage(card.querySelector('[data-browse]'), stageKey(st.id), `<div class="kp-browse-sample" inert>${screenHtml(st.id, lang, 'pick')}</div>`);
		browseCards.set(cacheKey, card);
	}
	const box = card.firstElementChild;
	const key = stageKey(st.id);
	if (box.dataset.kpStyle !== key) {
		box.dataset.kpStyle = key;
		fit.stale.add(card);
	}
	// 卡片不在頁面上時日夜切換找不到它，放回來時補上
	if (box.dataset.kpMode !== mode) box.dataset.kpMode = mode;
	if (key !== st.id) ensureFonts(pickedPackage(st.id));
	const traits = picksKey();
	const path = STUDIO_PAGES.includes(next) ? `#/${next}` : '#/';
	const link = `${STUDIO}?style=${encodeURIComponent(st.id)}${traits ? `&traits=${encodeURIComponent(traits)}` : ''}${path}`;
	const a = card.querySelector('.kp-browse-link');
	if (a.getAttribute('href') !== link) a.setAttribute('href', link);
	return card;
}

function renderDesignPicker(next) {
	browse.next = next;
	hideTip();
	renderTraitPicker();
	renderDesignGrid();
}
function renderDesignGrid() {
	const ranked = rankStyles(builtinPackages, browse.picks).slice(0, browse.shown);
	syncPickCss(ranked.map((p) => p.id));
	const cards = ranked.map((p) => browseCard(styleInfo.get(p.id), browse.next));
	const grid = document.getElementById('browse-grid');
	if (cards.length !== grid.children.length || cards.some((c, i) => grid.children[i] !== c)) grid.replaceChildren(...cards);
	document.getElementById('browse-more').hidden = browse.shown >= builtinPackages.length;
	fit.run();
}

document.getElementById('trait-picker').addEventListener('click', (e) => {
	const btn = e.target.closest('[data-option]');
	if (btn) {
		const { group, option } = btn.dataset;
		if (browse.picks[group] === option) delete browse.picks[group];
		else browse.picks[group] = option;
	} else if (e.target.closest('[data-trait-clear]')) browse.picks = {};
	else return;
	browse.shown = PAGE_SIZE;
	hideTip();
	// 只更新按鈕狀態，不重建整列（焦點留在剛點的按鈕上）
	for (const b of document.querySelectorAll('#trait-picker [data-option]')) b.setAttribute('aria-pressed', String(browse.picks[b.dataset.group] === b.dataset.option));
	document.querySelector('#trait-picker [data-trait-clear]').hidden = !picksKey();
	renderDesignGrid();
});
document.getElementById('browse-more').addEventListener('click', () => {
	browse.shown += PAGE_SIZE;
	renderDesignGrid();
});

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

// 卡片預覽完整呈現：整個畫面以桌面寬度（1040px）排版，量出實際寬高，
// 以 zoom 等比縮到剛好放進 4:3 的卡片（寬或高先碰到邊為準），在卡片內置中，不裁切。
// 效能：讀寫分批（先全部寫、再全部讀、最後全部寫），一批卡片不論幾張都只觸發固定次數的排版；
// 每張卡在同一卡片寬度、同一組樣式下只量一次（stale 記下需要重量的卡片）
const FIT_BASE_SCREEN = 1040;
const fit = {
	width: 0,
	stale: new Set(),
	sizes: new WeakMap(),
	run() {
		const grid = document.getElementById('browse-grid');
		if (!grid || grid.closest('[hidden]')) return;
		const cards = [...grid.children];
		if (!cards.length) return;
		// 所有卡片同寬，量第一張的舞台就好
		const stageOf = (card) => card.firstElementChild;
		const width = stageOf(cards[0]).clientWidth;
		const height = stageOf(cards[0]).clientHeight;
		if (width !== this.width) {
			this.width = width;
			for (const card of cards) this.stale.add(card);
		}
		const jobs = cards.filter((card) => this.stale.has(card) || !this.sizes.has(card));
		if (!jobs.length || !width) return;
		const sampleOf = (card) => stageOf(card).firstElementChild;
		for (const card of jobs) {
			const sample = sampleOf(card);
			sample.style.zoom = '';
			sample.style.width = `${FIT_BASE_SCREEN}px`;
		}
		const sizes = jobs.map((card) => {
			const sample = sampleOf(card);
			return { w: Math.max(FIT_BASE_SCREEN, sample.scrollWidth), h: sample.offsetHeight };
		});
		jobs.forEach((card, i) => {
			const { w, h } = sizes[i];
			const sample = sampleOf(card);
			if (w !== FIT_BASE_SCREEN) sample.style.width = `${w}px`;
			sample.style.zoom = String(Math.min(width / w, height / (h || 1)));
			this.sizes.set(card, sizes[i]);
			this.stale.delete(card);
		});
	},
	// 這些卡片的字型剛載好：只重量這幾張
	refit(cards) {
		for (const card of cards) this.stale.add(card);
		this.run();
	},
};
let fitFrame = 0;
new ResizeObserver(() => {
	cancelAnimationFrame(fitFrame);
	fitFrame = requestAnimationFrame(() => fit.run());
}).observe(document.getElementById('browse-grid'));
document.fonts?.ready.then(() => fit.refit([...browseCards.values()]));
// 風格字型在卡片捲進畫面附近才下載；字型檔載好時只重量用到這些字族的卡片，
// 否則卡片仍用備用字型量到的縮放，較寬的字型會讓預覽邊緣被切掉
onFontsLoaded((families) => {
	const hit = [];
	for (const card of document.getElementById('browse-grid').children) {
		const key = card.firstElementChild?.dataset.kpStyle ?? '';
		const id = key.replace(/^pick-/, '');
		const pkg = key === id ? packages[id] : pickedPackage(id);
		if (packageFamilies(pkg).some((f) => families.has(f))) hit.push(card);
	}
	if (hit.length) fit.refit(hit);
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
