// 公開站台列出的風格：名稱與描述沿用舊站，色彩與元件值來自 kit/themes/<id>.kallopis.json。
// family 相同的風格在風格頁以「變體」切換（立體浮層：微立體／立體；Master UI：Moonstone／Paper）。
// 預設風格是 Kallopis 原本的暖紙（parchment）。
export const DEFAULT_STYLE = 'parchment';

export const STYLES = [
	{
		id: "parchment",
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
