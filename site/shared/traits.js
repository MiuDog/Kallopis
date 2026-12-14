// 核心樣式：設計頁先挑幾個樣式（圓角、間距、邊框、色調、字級、字型），再從內建風格裡找出最相符的範例，
// 每張範例都先套上挑好的樣式再呈現；點範例後帶著同樣的樣式進 Studio 調細節（studio/?style=<id>&traits=<清單>）。
// 純函式：設計頁與 Studio 共用，同樣的輸入一定得到同樣的結果。
import fontCatalog from '../../kit/fonts/catalog.json';

const FONT_CATEGORY = new Map(fontCatalog.fonts.map((f) => [f.family, f.category]));

// 每組樣式的選項依程度排序（ordered）：相鄰的選項算半相符；色調與字型沒有程度之分
// value：選項代表的參數值；判斷範例屬於哪個選項時取最接近的值
export const TRAIT_GROUPS = [
	{
		id: 'corners',
		name: { en: 'Corners', 'zh-Hant': '圓角' },
		ordered: true,
		param: 'radius.scale',
		options: [
			{ id: 'square', name: { en: 'Square', 'zh-Hant': '直角' }, value: 0 },
			{ id: 'small', name: { en: 'Small', 'zh-Hant': '小圓角' }, value: 0.5 },
			{ id: 'rounded', name: { en: 'Rounded', 'zh-Hant': '圓潤' }, value: 1.2 },
			{ id: 'pill', name: { en: 'Pill', 'zh-Hant': '膠囊' }, value: 2.5 },
		],
	},
	{
		id: 'spacing',
		name: { en: 'Spacing', 'zh-Hant': '間距' },
		ordered: true,
		param: 'space.gap',
		options: [
			{ id: 'none', name: { en: 'No gaps', 'zh-Hant': '無間距' }, value: 0, params: { space: { gap: 0, padding: 0.75 } } },
			{ id: 'standard', name: { en: 'Standard', 'zh-Hant': '標準' }, value: 1, params: { space: { gap: 1, padding: 1 } } },
			{ id: 'loose', name: { en: 'Loose', 'zh-Hant': '寬鬆' }, value: 1.5, params: { space: { gap: 1.5, padding: 1.35 } } },
		],
	},
	{
		id: 'border',
		name: { en: 'Borders', 'zh-Hant': '邊框' },
		ordered: true,
		param: 'line.width',
		options: [
			{ id: 'none', name: { en: 'None', 'zh-Hant': '無邊框' }, value: 0 },
			{ id: 'thin', name: { en: 'Thin', 'zh-Hant': '細邊框' }, value: 0.5 },
			{ id: 'thick', name: { en: 'Thick', 'zh-Hant': '粗邊框' }, value: 1.5 },
		],
	},
	{
		id: 'tone',
		name: { en: 'Tone', 'zh-Hant': '色調' },
		ordered: false,
		// 色調只用來挑範例，不改範例的顏色（顏色交給 Studio 調）
		options: [
			{ id: 'neutral', name: { en: 'Neutral', 'zh-Hant': '中性' } },
			{ id: 'warm', name: { en: 'Warm', 'zh-Hant': '暖色' } },
			{ id: 'cool', name: { en: 'Cool', 'zh-Hant': '冷色' } },
			{ id: 'vivid', name: { en: 'Vivid', 'zh-Hant': '鮮豔' } },
		],
	},
	{
		id: 'type',
		name: { en: 'Type size', 'zh-Hant': '字級' },
		ordered: true,
		param: 'type.scale',
		options: [
			{ id: 'compact', name: { en: 'Compact', 'zh-Hant': '緊湊' }, value: 0.92 },
			{ id: 'standard', name: { en: 'Standard', 'zh-Hant': '標準' }, value: 1 },
			{ id: 'large', name: { en: 'Large', 'zh-Hant': '大字' }, value: 1.14 },
		],
	},
	{
		id: 'font',
		name: { en: 'Font', 'zh-Hant': '字型' },
		ordered: false,
		// 範例的內文字型不是這一類時，換成該類的代表字型（中文字型跟著換成同類）
		options: [
			{ id: 'sans', name: { en: 'Sans', 'zh-Hant': '無襯線' }, fonts: { body: 'Inter', cjk: 'Noto Sans TC' } },
			{ id: 'serif', name: { en: 'Serif', 'zh-Hant': '襯線' }, fonts: { body: 'Source Serif 4', cjk: 'Noto Serif TC' } },
			{ id: 'mono', name: { en: 'Mono', 'zh-Hant': '等寬' }, fonts: { body: 'IBM Plex Mono' } },
		],
	},
];

const GROUP = new Map(TRAIT_GROUPS.map((g) => [g.id, g]));
const get = (obj, key) => key.split('.').reduce((o, k) => o?.[k], obj);
const UNIT = { 'radius.scale': 1, 'space.gap': 1, 'line.width': 0.5, 'type.scale': 1 };

// 主色的色調：與設計頁標籤相同的分法
export function toneOf(params = {}) {
	const { hue = 0, chroma = 0 } = params.brand ?? {};
	if (chroma < 0.06) return 'neutral';
	if (chroma >= 0.2) return 'vivid';
	return hue < 90 || hue >= 300 ? 'warm' : hue >= 150 ? 'cool' : 'neutral';
}

// 一套風格在各組樣式屬於哪個選項
export function classify(pkg) {
	const out = {};
	for (const g of TRAIT_GROUPS) {
		if (g.param) {
			const v = get(pkg.params, g.param) ?? UNIT[g.param];
			out[g.id] = g.options.reduce((best, o) => (Math.abs(o.value - v) < Math.abs(best.value - v) ? o : best)).id;
		} else if (g.id === 'tone') out[g.id] = toneOf(pkg.params);
		else if (g.id === 'font') {
			const category = FONT_CATEGORY.get(pkg.fonts?.body?.family);
			out[g.id] = ['serif', 'mono'].includes(category) ? category : 'sans';
		}
	}
	return out;
}

// 相符程度：每組挑了的樣式，同一個選項得 1 分，有程度之分且相鄰的得 0.5 分
export function matchScore(pkg, picks) {
	const own = classify(pkg);
	let score = 0;
	for (const [groupId, optionId] of Object.entries(picks)) {
		const g = GROUP.get(groupId);
		if (!g) continue;
		if (own[groupId] === optionId) score += 1;
		else if (g.ordered) {
			const ids = g.options.map((o) => o.id);
			if (Math.abs(ids.indexOf(own[groupId]) - ids.indexOf(optionId)) === 1) score += 0.5;
		}
	}
	return score;
}

// 依相符程度排序（同分時保留原本的順序，手工調校的內建風格在前）
export function rankStyles(packages, picks) {
	return packages
		.map((pkg, i) => ({ pkg, i, score: matchScore(pkg, picks) }))
		.sort((a, b) => b.score - a.score || a.i - b.i)
		.map((x) => x.pkg);
}

// 把挑好的樣式套到一套風格上，回傳新的設計包（不改原本的）
export function applyTraits(pkg, picks) {
	const out = structuredClone(pkg);
	out.params ??= {};
	for (const [groupId, optionId] of Object.entries(picks)) {
		const g = GROUP.get(groupId);
		const o = g?.options.find((x) => x.id === optionId);
		if (!o) continue;
		if (o.params) for (const [k, v] of Object.entries(o.params)) out.params[k] = { ...out.params[k], ...v };
		else if (g.param) {
			const [a, b] = g.param.split('.');
			out.params[a] = { ...out.params[a], [b]: o.value };
		}
		if (o.fonts && classify(out).font !== optionId) {
			out.fonts = { ...out.fonts };
			for (const [role, family] of Object.entries(o.fonts)) {
				const font = fontCatalog.fonts.find((f) => f.family === family);
				out.fonts[role] = { family, license: font.license };
			}
			// 標題字型不是同一類時拿掉，跟著內文
			const title = FONT_CATEGORY.get(out.fonts.title?.family);
			if (out.fonts.title && title !== optionId) delete out.fonts.title;
		}
	}
	return out;
}

// 網址參數：corners.pill,border.none
export function encodeTraits(picks) {
	return TRAIT_GROUPS.filter((g) => picks[g.id]).map((g) => `${g.id}.${picks[g.id]}`).join(',');
}
export function decodeTraits(text) {
	const picks = {};
	for (const part of String(text ?? '').split(',')) {
		const [groupId, optionId] = part.split('.');
		if (GROUP.get(groupId)?.options.some((o) => o.id === optionId)) picks[groupId] = optionId;
	}
	return picks;
}
