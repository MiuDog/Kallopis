// 風格字型（設計包 v3 的 fonts 欄位）：每套風格指定內文、標題、等寬、數字與中文字型。
// 字型只能從字型目錄（kit/fonts/catalog.json）挑選：目錄只收 OFL-1.1、Apache-2.0 這類允許自由使用與再散布的字型，
// 每種用途只接受適合的字型（例如等寬欄位只能放等寬字型、中文欄位只能放繁體中文字型），這就是規則 R8。
// 零相依 ESM，Node 與瀏覽器共用。

export const FONT_LICENSES = ['OFL-1.1', 'Apache-2.0'];

// 用途：內文、標題、等寬、數字（表格與統計數值）、中文；必填的是內文、等寬與中文
export const FONT_ROLES = {
	body: { label: '內文字型', required: true },
	title: { label: '標題字型', required: false },
	mono: { label: '等寬字型', required: true },
	figures: { label: '數字字型', required: false },
	cjk: { label: '中文字型', required: true },
};

const GENERIC = { sans: 'sans-serif', serif: 'serif', mono: 'monospace', display: 'sans-serif', handwriting: 'cursive' };

export function fontIndex(catalog) {
	const list = Array.isArray(catalog) ? catalog : (catalog?.fonts ?? []);
	return new Map(list.map((f) => [f.family, f]));
}

/**
 * R8：字型必須在目錄裡、授權與目錄相同且屬於允許清單，並且適合所在的用途。
 * @returns 違反清單（與 checkRules 相同的結構）；空陣列表示通過
 */
export function fontViolations(fonts, catalog) {
	const index = fontIndex(catalog);
	const out = [];
	const push = (role, message, actual = '') => out.push({ rule: 'R8', mode: 'both', tokens: [role], actual, need: '目錄內、開放授權、符合用途', message: `R8：${FONT_ROLES[role]?.label ?? role}${message}` });
	if (fonts == null) return out;
	for (const [role, spec] of Object.entries(FONT_ROLES)) {
		const entry = fonts[role];
		if (entry == null) {
			if (spec.required) push(role, '必須指定');
			continue;
		}
		const font = index.get(entry.family);
		if (!font) {
			push(role, `「${entry.family}」不在字型目錄裡`, entry.family);
			continue;
		}
		if (!FONT_LICENSES.includes(font.license)) push(role, `「${font.family}」的授權 ${font.license} 不允許自由再散布`, font.license);
		else if (entry.license !== font.license) push(role, `「${font.family}」的授權應記為 ${font.license}，目前是 ${entry.license ?? '空白'}`, entry.license ?? '');
		if (!font.roles.includes(role)) push(role, `不能用「${font.family}」（${font.script === 'cjk' ? '中文字型' : font.category}）`, font.family);
	}
	return out;
}

const quote = (family) => `"${family}"`;

// 各用途的完整字型堆疊：拉丁字型在前、中文字型其次、最後是通用字族
export function fontStacks(fonts, catalog) {
	if (!fonts) return null;
	const index = fontIndex(catalog);
	const cjk = fonts.cjk ? quote(fonts.cjk.family) : null;
	const stack = (entry, fallback) => {
		const font = index.get(entry.family);
		return [quote(entry.family), cjk, GENERIC[font?.category] ?? fallback].filter(Boolean).join(', ');
	};
	const body = fonts.body ? stack(fonts.body, 'sans-serif') : null;
	return {
		body,
		title: fonts.title ? stack(fonts.title, 'sans-serif') : body,
		mono: fonts.mono ? stack(fonts.mono, 'monospace') : null,
		figures: fonts.figures ? stack(fonts.figures, 'sans-serif') : null,
	};
}

/**
 * 字型 token。scoped 為 true 時（局部套用）直接覆寫 master-ui 的 --font-family-sans／-mono，
 * 因為它們在 :root 就已展開；匯出到 :root 時改寫 master-ui 預留的掛勾 --font-sans／--font-mono。
 */
export function fontTokens(fonts, catalog, { scoped = false } = {}) {
	const s = fontStacks(fonts, catalog);
	if (!s) return {};
	const out = {};
	if (s.body) out[scoped ? '--font-family-sans' : '--font-sans'] = s.body;
	if (s.mono) out[scoped ? '--font-family-mono' : '--font-mono'] = s.mono;
	if (fonts.title) out['--font-family-title'] = s.title;
	if (s.figures) out['--font-family-figures'] = s.figures;
	return out;
}

// 要下載的字型：每個字族一個 Google Fonts CSS 網址；只要 400～700 的字重，可變字型以範圍取一個檔案。
// 中文字型由 Google Fonts 依 unicode-range 切片，瀏覽器只下載畫面上用到的字。
export function fontFamilies(fonts) {
	if (!fonts) return [];
	return [...new Set(Object.keys(FONT_ROLES).map((r) => fonts[r]?.family).filter(Boolean))];
}

export function fontHref(family, catalog) {
	const font = fontIndex(catalog).get(family);
	if (!font) return null;
	let axis = '';
	if (font.weightRange) {
		const [lo, hi] = font.weightRange;
		const a = Math.max(lo, 400);
		const b = Math.min(hi, 700);
		if (a < b) axis = `:wght@${a}..${b}`;
	} else if (font.weights) {
		const ws = font.weights.filter((w) => w >= 400 && w <= 700);
		if (ws.length > 1) axis = `:wght@${ws.join(';')}`;
	}
	return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}${axis}&display=swap`;
}

// 設計包裡記錄的字型（含授權），給說明與匯出使用
export function fontCredits(fonts, catalog) {
	const index = fontIndex(catalog);
	return fontFamilies(fonts).map((family) => {
		const font = index.get(family);
		return { family, license: font?.license ?? null, url: font?.url ?? null };
	});
}
