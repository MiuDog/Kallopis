// 設計頁瀑布流（home/masonry.js）：用許多組隨機卡片高度、2～6 欄實際擺一次，量出排版結果。
// 檢查：每張卡上方都緊貼上一張（或在最頂端），沒有空白；跨欄的整個畫面卡只放在等高的欄上、彼此不並排；
// 卡片不重疊、全部都有放到；拉長補齊的情況很少見。
import { expect, test } from 'vitest';
import { planMasonry } from '../home/masonry.js';

type Item = { h: number; span?: number; hNarrow?: number };
type Placed = { col: number; span: number; top: number; h: number; stretched: number; narrowed: boolean };

function rng(seed: number) {
	let x = seed >>> 0 || 1;
	return () => {
		x ^= x << 13;
		x ^= x >>> 17;
		x ^= x << 5;
		return (x >>> 0) / 2 ** 32;
	};
}

// 和設計頁相同的組成：15 套風格，每套 1 張風格卡、2 張元件卡、1 張屬性卡，每三套 1 張整個畫面
function feed(seed: number, colW: number): Item[] {
	const r = rng(seed);
	const items: Item[] = [];
	for (let s = 0; s < 15; s++) {
		items.push({ h: 140 + r() * 120 });
		if (s % 3 === 0) {
			const ratio = 0.48 + r() * 0.12;
			items.push({ h: (colW * 2 + 16) * ratio, hNarrow: colW * ratio, span: 2 });
		}
		items.push({ h: 90 + r() * 320 });
		items.push({ h: 90 + r() * 320 });
		items.push({ h: 150 + r() * 130 });
	}
	return items;
}

const GAP = 16;

function check(items: Item[], cols: number) {
	const { cards, height } = planMasonry(items, { cols, gap: GAP, unit: 32 }) as { cards: Placed[]; height: number };
	expect(cards.length).toBe(items.length);
	expect(cards.every(Boolean)).toBe(true);
	// 每欄依 top 排序後一張接一張：第一張在 0，之後每張的 top = 上一張底部 + gap
	for (let c = 0; c < cols; c++) {
		const inCol = cards.filter((p) => p.col <= c && c < p.col + p.span).sort((a, b) => a.top - b.top);
		let y = 0;
		for (const p of inCol) {
			expect(p.top).toBe(y);
			y = p.top + p.h + GAP;
		}
	}
	// 高度都是格距的倍數減掉 gap，而且不比自然高度矮
	cards.forEach((p, i) => {
		expect((p.h + GAP) % 32).toBe(0);
		expect(p.h).toBeGreaterThanOrEqual(p.narrowed ? items[i]!.hNarrow! : items[i]!.h);
		expect(p.stretched).toBeLessThanOrEqual(64);
	});
	// 跨欄卡：垂直範圍彼此不重疊（不會並排、不會擠在一起）
	const wides = cards.filter((p) => p.span > 1).sort((a, b) => a.top - b.top);
	for (let i = 1; i < wides.length; i++) expect(wides[i]!.top).toBeGreaterThanOrEqual(wides[i - 1]!.top + wides[i - 1]!.h + GAP);
	expect(height).toBe(Math.max(...cards.map((p) => p.top + p.h)));
	return { stretched: cards.filter((p) => p.stretched > 0).map((p) => p.stretched), narrowed: cards.filter((p) => p.narrowed).length };
}

test('2～6 欄、300 組隨機高度：上方不留白、跨欄卡不並排、極少需要拉長', async () => {
	const stats: Record<number, { runs: number; stretchedCards: number; maxStretch: number; narrowed: number }> = {};
	for (let cols = 2; cols <= 6; cols++) {
		const colW = (1600 - GAP * (cols - 1)) / cols;
		const s = (stats[cols] = { runs: 0, stretchedCards: 0, maxStretch: 0, narrowed: 0 });
		for (let seed = 1; seed <= 300; seed++) {
			const { stretched, narrowed } = check(feed(seed * 7919 + cols, colW), cols);
			s.runs++;
			s.narrowed += narrowed;
			s.stretchedCards += stretched.length;
			s.maxStretch = Math.max(s.maxStretch, ...stretched, 0);
		}
	}
	if (process.env.MASONRY_STATS) (await import("node:fs")).writeFileSync(process.env.MASONRY_STATS, JSON.stringify(stats));
	// 3 欄以上幾乎都靠「等高才插入」與「挑剛好補齊的卡」解決，平均每 10 頁最多 1 張卡被拉長
	for (let cols = 3; cols <= 6; cols++) expect(stats[cols]!.stretchedCards / stats[cols]!.runs).toBeLessThanOrEqual(0.1);
});

test('一欄時跨欄卡也只佔一欄；只有整個畫面卡時兩兩並排成格', () => {
	check(feed(1, 360), 1);
	const only = Array.from({ length: 5 }, (_, i) => ({ h: 200 + i * 10, span: 2 }));
	const { cards } = planMasonry(only, { cols: 4, gap: GAP, unit: 32 }) as { cards: Placed[] };
	expect(cards.every((p) => p.span === 2)).toBe(true);
	for (let c = 0; c < 4; c++) {
		const inCol = cards.filter((p) => p.col <= c && c < p.col + p.span).sort((a, b) => a.top - b.top);
		let y = 0;
		for (const p of inCol) {
			expect(p.top).toBe(y);
			y = p.top + p.h + GAP;
		}
	}
});
