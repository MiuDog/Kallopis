// 風格字型的載入：只有在預覽、卡片、全頁畫面或 Studio 舞台真的顯示時才下載。
// 每個字族一份 Google Fonts CSS（只取 400～700 字重；中文字型依 unicode-range 切片，只下載畫面用到的字）。
// 同一字族只載一次。首頁與 Studio 共用。
import { fontFamilies, fontHref } from '../../kit/lib/fonts.mjs';
import fontCatalog from '../../kit/fonts/catalog.json';

const loaded = new Set();
let preconnected = false;

function preconnect() {
	if (preconnected || typeof document === 'undefined') return;
	preconnected = true;
	for (const href of ['https://fonts.googleapis.com', 'https://fonts.gstatic.com']) {
		const link = document.createElement('link');
		link.rel = 'preconnect';
		link.href = href;
		if (href.includes('gstatic')) link.crossOrigin = '';
		document.head.append(link);
	}
}

/** 載入一個設計包用到的字型；回傳這次新加入的網址 */
export function ensureFonts(pkg) {
	if (typeof document === 'undefined') return [];
	const added = [];
	for (const family of fontFamilies(pkg?.fonts)) {
		if (loaded.has(family)) continue;
		const href = fontHref(family, fontCatalog.fonts);
		if (!href) continue;
		loaded.add(family);
		preconnect();
		const link = document.createElement('link');
		link.rel = 'stylesheet';
		link.href = href;
		link.dataset.kpFont = family;
		document.head.append(link);
		added.push(href);
	}
	return added;
}

/**
 * 容器捲進畫面附近時才載入它那套風格的字型。
 * @param {(id: string) => object | undefined} lookup 依風格 id 取設計包
 */
export function fontWatcher(lookup) {
	const load = (el) => ensureFonts(lookup(el.dataset.kpStyle));
	if (typeof IntersectionObserver === 'undefined') return { observe: load };
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) {
				if (!e.isIntersecting) continue;
				io.unobserve(e.target);
				load(e.target);
			}
		},
		{ rootMargin: '200px' },
	);
	return { observe: (el) => io.observe(el) };
}

export const fontCatalogFonts = fontCatalog.fonts;
