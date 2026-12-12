// 公開站台列出的風格：名稱與描述沿用舊站，色彩與元件值來自 kit/themes/<id>.kallopis.json。
// family 相同的風格在風格頁以「變體」切換（立體浮層：微立體／立體；Master UI：Moonstone／Paper）。
// 預設風格是 Kallopis 原本的暖紙（parchment）。
// tags 用於設計頁（所有風格的瀏覽頁）的搜尋與篩選，標籤定義在 TAG_GROUPS。
import libraryRecipes from '../../kit/library/styles.json';
import librarySources from '../../kit/library/sources.json';

export const DEFAULT_STYLE = 'parchment';

// 標籤依面向分組；篩選時各組標籤一起參與聯集或交集
export const TAG_GROUPS = [
	{
		id: 'kind',
		name: { en: 'Type', 'zh-Hant': '類型' },
		tags: {
			style: { en: 'Whole style', 'zh-Hant': '整套風格' },
			component: { en: 'Component', 'zh-Hant': '元件' },
			property: { en: 'Property', 'zh-Hant': '屬性' },
			screen: { en: 'Whole screen', 'zh-Hant': '整個畫面' },
		},
	},
	{
		id: 'use',
		name: { en: 'Use', 'zh-Hant': '用途' },
		tags: {
			general: { en: 'General', 'zh-Hant': '通用' },
			workbench: { en: 'Workbench', 'zh-Hant': '工作台' },
			'dev-tools': { en: 'Dev tools', 'zh-Hant': '開發工具' },
			data: { en: 'Data', 'zh-Hant': '資料分析' },
			finance: { en: 'Finance', 'zh-Hant': '金融' },
			admin: { en: 'Admin', 'zh-Hant': '後台管理' },
			health: { en: 'Health', 'zh-Hant': '醫療' },
			creative: { en: 'Creative', 'zh-Hant': '創作' },
			media: { en: 'Media', 'zh-Hant': '影音娛樂' },
			editorial: { en: 'Editorial', 'zh-Hant': '內容編輯' },
		},
	},
	{
		id: 'tone',
		name: { en: 'Tone', 'zh-Hant': '色調' },
		tags: {
			warm: { en: 'Warm', 'zh-Hant': '暖色' },
			cool: { en: 'Cool', 'zh-Hant': '冷色' },
			neutral: { en: 'Neutral', 'zh-Hant': '中性' },
			vivid: { en: 'Vivid', 'zh-Hant': '鮮豔' },
		},
	},
	{
		id: 'feel',
		name: { en: 'Feel', 'zh-Hant': '質感' },
		tags: {
			soft: { en: 'Soft', 'zh-Hant': '柔和' },
			sharp: { en: 'Sharp', 'zh-Hant': '銳利' },
			lines: { en: 'Hairlines', 'zh-Hant': '細線' },
			depth: { en: 'Depth', 'zh-Hant': '立體' },
			glass: { en: 'Glass', 'zh-Hant': '玻璃' },
			dense: { en: 'Dense', 'zh-Hant': '高密度' },
			airy: { en: 'Airy', 'zh-Hant': '寬鬆' },
			bold: { en: 'High contrast', 'zh-Hant': '高對比' },
		},
	},
	{
		id: 'source',
		name: { en: 'Source', 'zh-Hant': '來源' },
		tags: {
			'master-ui': { en: 'Master UI', 'zh-Hant': 'Master UI' },
			'open-source': { en: 'Open-source library', 'zh-Hant': '開源庫' },
		},
	},
];

export const STYLES = [
	{
		id: "parchment",
		tags: ['general', 'editorial', 'warm', 'soft'],
		family: "parchment",
		name: {
			en: "Parchment",
			'zh-Hant': "暖紙書房"
		},
		desc: {
			en: "Kallopis warm parchment baseline with low-contrast controls and gentle paper elevation.",
			'zh-Hant': "原始暖紙基準表面、低對比中性控制項與柔和紙片微浮手感。"
		}
	},
	{
		id: "elevation",
		tags: ['general', 'workbench', 'vivid', 'depth', 'glass'],
		family: "elevation",
		name: {
			en: "Elevation",
			'zh-Hant': "立體浮層"
		},
		desc: {
			en: "Unified elevation spectrum—dial seamlessly between restrained micro-bevel workbenches and full color-block frosted glass.",
			'zh-Hant': "統一立體光譜系列：可自由調整立體程度，從克制的微立體微亮邊一路切換至飽滿色塊與半透明磨砂玻璃。"
		}
	},
	{
		id: "micro-elevation",
		tags: ['workbench', 'warm', 'depth'],
		family: "elevation",
		name: {
			en: "Micro Elevation",
			'zh-Hant': "微立體"
		},
		desc: {
			en: "Restrained micro-bevel workbench surfaces with warm charcoal layers.",
			'zh-Hant': "克制的微立體微亮邊與暖炭灰層次，適合長時間專注的工作台。"
		}
	},
	{
		id: "modern-minimal",
		tags: ['editorial', 'neutral', 'lines', 'airy'],
		family: "modern-minimal",
		name: {
			en: "Editorial Minimal",
			'zh-Hant': "編輯簡約"
		},
		desc: {
			en: "1px editorial hairlines, restrained linear transitions, and quiet alabaster typography.",
			'zh-Hant': "1px 細線分隔、克制俐落的線性過場與編輯排版留白。"
		}
	},
	{
		id: "dev-precision",
		tags: ['dev-tools', 'cool', 'lines', 'dense'],
		family: "dev-precision",
		name: {
			en: "Dev Precision",
			'zh-Hant': "開發精密"
		},
		desc: {
			en: "Linear & Vercel inspired precision: deep slate layers, hairline borders, electric indigo accents, and keyboard-first rhythm.",
			'zh-Hant': "專為程式開發與 IDE 工具打造：冷調深岩分層、銳利細線、電光靛藍強調色與鍵盤優先操作節奏。"
		}
	},
	{
		id: "quant-terminal",
		tags: ['finance', 'data', 'dense', 'bold'],
		family: "quant-terminal",
		name: {
			en: "Quant Terminal",
			'zh-Hant': "金融終端"
		},
		desc: {
			en: "High-density financial terminal aesthetics with tabular numerals, instant state changes, and disciplined emerald/crimson signals.",
			'zh-Hant': "高資訊密度金融交易終端語彙：等寬對齊數值、零延遲狀態回饋與克制的紅綠漲跌訊號色。"
		}
	},
	{
		id: "data-notebook",
		tags: ['data', 'dev-tools', 'cool', 'lines'],
		family: "data-notebook",
		name: {
			en: "Data Notebook",
			'zh-Hant': "資料筆記"
		},
		desc: {
			en: "Computational notebook clarity inspired by Observable and Jupyter: modular code cells, crisp lab surfaces, and scientific chart hues.",
			'zh-Hant': "資料科學與分析筆記語彙：模組化程式碼儲存格、俐落實驗室白／深海藍底色與清晰圖表色階。"
		}
	},
	{
		id: "studio-canvas",
		tags: ['creative', 'workbench', 'neutral', 'dense'],
		family: "studio-canvas",
		name: {
			en: "Studio Canvas",
			'zh-Hant': "設計畫布"
		},
		desc: {
			en: "Color-neutral studio gray inspired by Figma and Blender so designers judge artwork accurately alongside compact inspector panels.",
			'zh-Hant': "專為設計與創作工具打造的零色偏中性灰畫布，搭配高密度屬性面板與鮮明選取框線。"
		}
	},
	{
		id: "swiss-brutal",
		tags: ['editorial', 'creative', 'sharp', 'bold'],
		family: "swiss-brutal",
		name: {
			en: "Swiss Brutal",
			'zh-Hant': "瑞士粗獷"
		},
		desc: {
			en: "0px corners, stark 1.5px ink rules, high-voltage safety orange signals, and uncompromising Swiss grid structure.",
			'zh-Hant': "0px 直角、1.5px 實線邊框、安全橘高對比訊號色與嚴謹瑞士網格結構。"
		}
	},
	{
		id: "enterprise-clarity",
		tags: ['admin', 'data', 'cool'],
		family: "enterprise-clarity",
		name: {
			en: "Enterprise Clarity",
			'zh-Hant': "企業清晰"
		},
		desc: {
			en: "Trust-blue enterprise hierarchy inspired by Stripe and Atlassian for complex workflows, tables, and RBAC consoles.",
			'zh-Hant': "企業級 SaaS 信任藍語彙：清晰資訊層級與穩健表單秩序，適合管理後台與審批系統。"
		}
	},
	{
		id: "clinical-calm",
		tags: ['health', 'admin', 'cool', 'soft', 'airy'],
		family: "clinical-calm",
		name: {
			en: "Clinical Calm",
			'zh-Hant': "醫療潔淨"
		},
		desc: {
			en: "High-clarity clinical surfaces with soothing sage-teal status cues and generous breathing room for zero-error readability.",
			'zh-Hant': "醫療與生技領域專屬的高清晰度潔淨介面，採柔和青綠訊號與充裕留白降低判讀疲勞。"
		}
	},
	{
		id: "cyber-neon",
		tags: ['media', 'creative', 'vivid', 'bold'],
		family: "cyber-neon",
		name: {
			en: "Cyber Neon",
			'zh-Hant': "霓虹電競"
		},
		desc: {
			en: "Deep violet-obsidian surfaces paired with vivid magenta and cyan accents for streaming, audio, and gaming tools.",
			'zh-Hant': "深紫黑曜底色搭配洋紅與電光青亮點，適合影音剪輯、串流控制與遊戲社群介面。"
		}
	},
	{
		id: "spatial-glass",
		tags: ['media', 'general', 'glass', 'depth', 'airy'],
		family: "spatial-glass",
		name: {
			en: "Spatial Glass",
			'zh-Hant': "液態玻璃"
		},
		desc: {
			en: "Optical frosted glass panels with specular edge highlights and floating docks inspired by modern spatial operating systems.",
			'zh-Hant': "空間運算液態玻璃語彙：高通透光學模糊、高光亮邊與懸浮式操控列。"
		}
	},
	{
		id: "moonstone",
		tags: ['general', 'cool', 'master-ui'],
		family: "master-ui",
		name: {
			en: "Master UI · Moonstone",
			'zh-Hant': "Master UI · 月光石"
		},
		desc: {
			en: "The original master-ui look: cool neutral surfaces and indigo brand, untouched.",
			'zh-Hant': "master-ui 原始外觀：冷調中性表面與靛藍品牌色，完全照搬。"
		}
	},
	{
		id: "paper",
		tags: ['general', 'warm', 'master-ui'],
		family: "master-ui",
		name: {
			en: "Master UI · Paper",
			'zh-Hant': "Master UI · 紙本"
		},
		desc: {
			en: "master-ui paper theme: warm paper neutrals with the same components.",
			'zh-Hant': "master-ui 的 Paper 主題：暖紙中性色，元件結構相同。"
		}
	}
];

// 復刻自開源 UI 庫的風格：配方在 kit/library/styles.json，設計包由 kit/library/scripts/build-styles.mjs 產生。
// 名稱用描述性的名字，不用來源庫的商標；描述寫明靈感來源與授權。色調與質感標籤由設計包的參數算出。
const LIBRARY_PACKAGES = Object.fromEntries(
	Object.values(import.meta.glob('../../kit/themes/*.kallopis.json', { eager: true, import: 'default' })).map((p) => [p.id, p]),
);
const LIBRARY_SOURCES = new Map(librarySources.libraries.map((l) => [l.id, l]));

function toneOf(params) {
	const { hue = 0, chroma = 0 } = params.brand ?? {};
	if (chroma < 0.06) return 'neutral';
	if (chroma >= 0.2) return 'vivid';
	return hue < 90 || hue >= 300 ? 'warm' : hue >= 150 ? 'cool' : 'neutral';
}
function feelOf(params) {
	const tags = [];
	const radius = params.radius?.scale ?? 1;
	const type = params.type?.scale ?? 1;
	if (radius <= 0.5) tags.push('sharp');
	else if (radius >= 1.4) tags.push('soft');
	if (type <= 0.95) tags.push('dense');
	else if (type >= 1.1) tags.push('airy');
	return tags;
}

const libraryStyles = libraryRecipes.styles.filter((r) => LIBRARY_PACKAGES[r.id]).map((recipe) => {
	const pkg = LIBRARY_PACKAGES[recipe.id];
	const lib = LIBRARY_SOURCES.get(recipe.source.library);
	const { primary, radiusPx, bodyPx } = recipe.from;
	return {
		id: recipe.id,
		tags: [...new Set([...recipe.use, toneOf(pkg.params), ...feelOf(pkg.params), 'open-source'])],
		family: recipe.family ?? recipe.id,
		screen: recipe.screen,
		source: { library: lib.name, version: recipe.source.version, license: lib.license, url: lib.repository ?? lib.homepage },
		name: recipe.name,
		desc: {
			en: `Inspired by the ${lib.name} ${recipe.source.version} defaults: brand ${primary}, ${radiusPx}px corners, ${bodyPx}px body text. ${lib.license}.`,
			'zh-Hant': `${pkg.description}${lib.license} 授權。`,
		},
	};
});
STYLES.push(...libraryStyles);

// 每套風格的整頁畫面（kit/library/screens/<id>.html）：只由 master-ui 元件組成，套上風格後元件、字型與顏色都是那一套的。
// 內建風格依第一個用途標籤選畫面；復刻風格用配方指定的畫面。
export const SCREEN_HTML = Object.fromEntries(
	Object.entries(import.meta.glob('../../kit/library/screens/*.html', { eager: true, query: '?raw', import: 'default' }))
		.map(([file, html]) => [file.split('/').pop().replace(/\.html$/, ''), html]),
);
const SCREEN_FOR_USE = { data: 'analytics', finance: 'finance', admin: 'admin', 'dev-tools': 'dev-tools', editorial: 'editorial', media: 'media', creative: 'creative', workbench: 'workbench', health: 'health', general: 'general' };
for (const style of STYLES) {
	style.screen ??= SCREEN_FOR_USE[style.tags.find((tag) => SCREEN_FOR_USE[tag])] ?? 'general';
}
