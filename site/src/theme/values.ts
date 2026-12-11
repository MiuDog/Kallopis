// 編輯欄位的文字與 token 值互轉。只做語法轉換；值是否合法一律交給 kit 的 parsePackage 判斷。

export type ParsedInput = { ok: true; value: unknown } | { ok: false; error: string };

const ALIAS = /^\{[^{}]+\}$/;

// 把 token 值轉成編輯欄位顯示的文字
export function formatValue(type: string, value: unknown): string {
	if (typeof value === 'string') return value;
	switch (type) {
		case 'color': {
			const v = value as { hex?: string; alpha?: number; components?: number[] };
			const hex = v.hex ?? `#${(v.components ?? [0, 0, 0]).map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')}`;
			return v.alpha !== undefined && v.alpha < 1 ? `${hex}${Math.round(v.alpha * 255).toString(16).padStart(2, '0')}` : hex;
		}
		case 'dimension':
		case 'duration': {
			const v = value as { value: number; unit: string };
			return `${v.value}${v.unit}`;
		}
		case 'fontFamily':
			return Array.isArray(value) ? value.join(', ') : String(value);
		case 'cubicBezier':
			return Array.isArray(value) ? value.join(', ') : String(value);
		case 'shadow':
			return JSON.stringify(value);
		default:
			return String(value);
	}
}

// 把編輯欄位的文字轉回 token 值；`{group.token}` 一律視為別名
export function parseInput(type: string, text: string): ParsedInput {
	const raw = text.trim();
	if (raw === '') return { ok: false, error: '不可為空' };
	if (ALIAS.test(raw)) return { ok: true, value: raw };
	switch (type) {
		case 'color':
			return /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(raw) ? { ok: true, value: raw.toLowerCase() } : { ok: false, error: '請輸入 #rrggbb 或 #rrggbbaa' };
		case 'dimension': {
			const m = /^(-?\d+(?:\.\d+)?)(px|rem)$/.exec(raw);
			return m ? { ok: true, value: { value: Number(m[1]), unit: m[2] } } : { ok: false, error: '請輸入數字加 px 或 rem，例如 8px' };
		}
		case 'duration': {
			const m = /^(\d+(?:\.\d+)?)(ms|s)$/.exec(raw);
			return m ? { ok: true, value: { value: Number(m[1]), unit: m[2] } } : { ok: false, error: '請輸入數字加 ms 或 s，例如 200ms' };
		}
		case 'number':
		case 'fontWeight': {
			const n = Number(raw);
			return Number.isFinite(n) ? { ok: true, value: n } : { ok: false, error: '請輸入數字' };
		}
		case 'fontFamily': {
			const list = raw.split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
			return list.length ? { ok: true, value: list } : { ok: false, error: '請輸入字型名稱，多個以逗號分隔' };
		}
		case 'cubicBezier': {
			const list = raw.split(',').map((s) => Number(s.trim()));
			return list.length === 4 && list.every(Number.isFinite) ? { ok: true, value: list } : { ok: false, error: '請輸入四個數字，例如 0.2, 0, 0, 1' };
		}
		case 'shadow':
			try {
				return { ok: true, value: JSON.parse(raw) };
			} catch {
				return { ok: false, error: '請輸入陰影的 JSON 陣列' };
			}
		default:
			return { ok: true, value: raw };
	}
}

// 色彩欄位給 <input type="color"> 用的 #rrggbb
export function colorPickerValue(css: string): string | null {
	const m = /^#([0-9a-fA-F]{6})/.exec(css);
	return m ? `#${m[1]!.toLowerCase()}` : null;
}
