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

/** 字族名稱正規化：FontFace.family 可能帶引號 */
export const normalizeFamily = (family) => String(family).trim().replace(/^(['"])(.*)\1$/, '$2').trim().toLowerCase();

/** 設計包用到的字族（正規化後） */
export const packageFamilies = (pkg) => fontFamilies(pkg?.fonts).map(normalizeFamily);

/**
 * 字型檔真的下載完成時通知（document.fonts 的 loadingdone）。同一個畫格內的多次通知合併成一次，
 * 回呼收到這段期間載好的字族（正規化後）。字型 CSS 只宣告 @font-face，字型檔要等文字排版用到才下載，
 * 所以這裡才是「字型已經改變文字寬度」的時間點。
 * @param {(families: Set<string>) => void} cb
 */
export function onFontsLoaded(cb, fontSet = typeof document === 'undefined' ? undefined : document.fonts) {
	if (!fontSet?.addEventListener) return () => {};
	let pending = null;
	const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (f) => setTimeout(f, 16);
	const flush = () => {
		const families = pending;
		pending = null;
		if (families?.size) cb(families);
	};
	const listener = (e) => {
		const faces = e.fontfaces ?? [];
		if (!faces.length) return;
		if (!pending) {
			pending = new Set();
			raf(flush);
		}
		for (const face of faces) pending.add(normalizeFamily(face.family));
	};
	fontSet.addEventListener('loadingdone', listener);
	return () => fontSet.removeEventListener('loadingdone', listener);
}

export const fontCatalogFonts = fontCatalog.fonts;
