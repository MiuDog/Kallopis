// 畫面預覽的登記處：每套風格在 styles/<風格 id>.js 提供自己的大型畫面（例如金融終端是交易畫面、資料筆記是分析筆記本）。
// 新增風格時，放一個同名檔案即可，這裡會自動找到；沒有提供畫面的風格就不顯示畫面預覽，不會借用別的風格。
// 每個畫面只能用 master-ui 元件（在所在風格的 token 下呈現）與只負責排版的 kp-scr-* class，規則由 test/screens.test.ts 檢查。
import './screens.css';

const modules = import.meta.glob('./styles/*.js', { eager: true, import: 'default' });
const SCREENS = Object.fromEntries(Object.entries(modules).map(([path, mod]) => [path.match(/([^/]+)\.js$/)[1], mod]));

export const screenIds = () => Object.keys(SCREENS);
export const hasScreen = (styleId) => Object.hasOwn(SCREENS, styleId);
export const screenTitle = (styleId, lang = 'zh-Hant') => SCREENS[styleId]?.title?.[lang] ?? SCREENS[styleId]?.title?.en ?? '';

// 回傳整個畫面的標記；ns 讓同一頁出現多份時，radio 群組與 id 不會互相衝突
export function screenHtml(styleId, lang = 'zh-Hant', ns = 'scr') {
	const mod = SCREENS[styleId];
	if (!mod) return '';
	return `<div class="kp-scr kp-scr-${styleId}">${mod.html(lang, `${ns}-${styleId}`)}</div>`;
}
