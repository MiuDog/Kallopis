// 畫面預覽的登記處：每套風格在 styles/<風格 id>.js 提供自己的大型畫面（例如金融終端是交易畫面、資料筆記是分析筆記本）。
// 新增風格時，放一個同名檔案即可，這裡會自動找到。
// 收錄的開源庫風格（kit/library/styles.json，另一條分支加入）沒有自己的檔案時，改用配方 screen 欄位指定的
// 用途畫面 kit/library/screens/<screen>.html；兩者都沒有的風格就不顯示畫面預覽，不會借用別的風格。
// 每個畫面只能用 master-ui 元件（在所在風格的 token 下呈現）與只負責排版的 kp-scr-* class，規則由 test/screens.test.ts 檢查。
import './screens.css';

const modules = import.meta.glob('./styles/*.js', { eager: true, import: 'default' });
const SCREENS = Object.fromEntries(Object.entries(modules).map(([path, mod]) => [path.match(/([^/]+)\.js$/)[1], mod]));

// 開源庫風格的用途畫面；這兩個檔案不存在時都是空的
const recipes = Object.values(import.meta.glob('../../../kit/library/styles.json', { eager: true, import: 'default' }))[0]?.styles ?? [];
const LIBRARY_HTML = Object.fromEntries(
	Object.entries(import.meta.glob('../../../kit/library/screens/*.html', { eager: true, query: '?raw', import: 'default' })).map(([path, html]) => [path.match(/([^/]+)\.html$/)[1], html]),
);
const LIBRARY_SCREEN = Object.fromEntries(recipes.filter((r) => Object.hasOwn(LIBRARY_HTML, r.screen)).map((r) => [r.id, r.screen]));
// 畫面檔開頭的註解寫著「整頁畫面：finance（金融看盤）」，拿來當中文名稱
const libraryTitle = (screen) => ({ en: screen, 'zh-Hant': LIBRARY_HTML[screen].match(/整頁畫面：\S+?（([^）]+)）/)?.[1] ?? screen });

export const screenIds = () => Object.keys(SCREENS);
export const hasScreen = (styleId) => Object.hasOwn(SCREENS, styleId) || Object.hasOwn(LIBRARY_SCREEN, styleId);
export function screenTitle(styleId, lang = 'zh-Hant') {
	const title = SCREENS[styleId]?.title ?? (LIBRARY_SCREEN[styleId] && libraryTitle(LIBRARY_SCREEN[styleId]));
	return title?.[lang] ?? title?.en ?? '';
}

// 回傳整個畫面的標記；ns 讓同一頁出現多份時，radio 群組與 id 不會互相衝突
export function screenHtml(styleId, lang = 'zh-Hant', ns = 'scr') {
	const mod = SCREENS[styleId];
	if (mod) return `<div class="kp-scr kp-scr-${styleId}">${mod.html(lang, `${ns}-${styleId}`)}</div>`;
	const screen = LIBRARY_SCREEN[styleId];
	if (screen) return `<div class="kp-scr kp-scr-library">${LIBRARY_HTML[screen].replace(/^<!--[\s\S]*?-->\s*/, '')}</div>`;
	return '';
}
