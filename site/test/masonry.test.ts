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

// 每次重新整理換一個 seed：同一個 seed 結果固定，不同 seed 擺法不同；每個 seed 都要守住上面的規則
test('隨機種子：2～6 欄、各 500 個 seed 都不留白、大卡不並排不擠在一起、平均分散', () => {
	const stats: Record<number, { runs: number; narrowed: number; stretched: number; minBetween: number; maxRatio: number }> = {};
	const layouts = new Set<string>();
	for (let cols = 2; cols <= 6; cols++) {
		const colW = (1600 - GAP * (cols - 1)) / cols;
		const s = (stats[cols] = { runs: 0, narrowed: 0, stretched: 0, minBetween: Infinity, maxRatio: 0 });
		for (let n = 1; n <= 500; n++) {
			const seed = (n * 2654435761) >>> 0;
			const items = feed(seed, colW);
			const plan = planMasonry(items, { cols, gap: GAP, unit: 32, seed }) as { cards: Placed[]; order: number[]; height: number };
			// 同一個 seed 再擺一次，結果一模一樣
			expect(planMasonry(items, { cols, gap: GAP, unit: 32, seed })).toEqual(plan);
			const { cards, order, height } = plan;
			expect(cards.every(Boolean)).toBe(true);
			// 上方不留白：每欄一張接一張
			for (let c = 0; c < cols; c++) {
				const inCol = cards.filter((p) => p.col <= c && c < p.col + p.span).sort((a, b) => a.top - b.top);
				let y = 0;
				for (const p of inCol) {
					expect(p.top).toBe(y);
					y = p.top + p.h + GAP;
				}
			}
			cards.forEach((p, i) => {
				expect((p.h + GAP) % 32).toBe(0);
				expect(p.h).toBeGreaterThanOrEqual(p.narrowed ? items[i]!.hNarrow! : items[i]!.h);
				expect(p.stretched).toBeLessThanOrEqual(64);
			});
			expect(height).toBe(Math.max(...cards.map((p) => p.top + p.h)));
			// 大卡（仍是兩欄寬的）：垂直範圍不重疊，依擺放順序兩張之間至少隔欄數張單欄卡
			const wideIdx = order.filter((i) => cards[i]!.span > 1);
			const wides = wideIdx.map((i) => cards[i]!);
			for (let i = 1; i < wides.length; i++) expect(wides[i]!.top).toBeGreaterThanOrEqual(wides[i - 1]!.top + wides[i - 1]!.h + GAP);
			const pos = wideIdx.map((i) => order.indexOf(i));
			for (let i = 1; i < pos.length; i++) s.minBetween = Math.min(s.minBetween, pos[i]! - pos[i - 1]! - 1);
			// 平均分散：頁首、各張大卡、頁尾之間的垂直距離，最長一段不超過平均的 2.75 倍
			const edges = [0, ...wides.map((p) => p.top), height];
			const steps = edges.slice(1).map((y, i) => y - edges[i]!);
			s.maxRatio = Math.max(s.maxRatio, Math.max(...steps) / (height / steps.length));
			s.narrowed += cards.filter((p) => p.narrowed).length;
			s.stretched += cards.filter((p) => p.stretched > 0).length;
			s.runs++;
			if (cols === 4 && n <= 50) layouts.add(JSON.stringify(wides.map((p) => [p.col, p.top])));
		}
	}
	if (process.env.MASONRY_STATS) console.log(JSON.stringify(stats));
	// 不同 seed 的大卡位置不一樣
	expect(layouts.size).toBeGreaterThanOrEqual(45);
	for (let cols = 2; cols <= 6; cols++) {
		expect(stats[cols]!.minBetween).toBeGreaterThanOrEqual(cols);
		expect(stats[cols]!.maxRatio).toBeLessThanOrEqual(2.75);
	}
	// 3 欄以上：平均每 10 頁最多 1 張卡被拉長、每 50 頁最多 1 張大卡縮成一欄
	for (let cols = 3; cols <= 6; cols++) {
		expect(stats[cols]!.stretched / stats[cols]!.runs).toBeLessThanOrEqual(0.1);
		expect(stats[cols]!.narrowed / stats[cols]!.runs).toBeLessThanOrEqual(0.02);
	}
}, 60_000); // 純計算、2500 次擺放：和其他測試檔並行時 CI 上會超過預設的 5 秒

test('設計頁卡片順序：同一個 seed 順序固定，相鄰兩張不同種類、前兩張不同風格', async () => {
	const { seededRandom, spreadOrder } = await import('../home/masonry.js');
	const cards = Array.from({ length: 15 }, (_, s) => [
		{ kind: 'style', group: `s${s}` },
		{ kind: 'component', group: `s${s}` },
		{ kind: 'component', group: `s${s}` },
		{ kind: 'property', group: `s${s}` },
	]).flat();
	const keys = { kind: (x: { kind: string }) => x.kind, group: (x: { group: string }) => x.group };
	const orders = new Set<string>();
	let bad = 0;
	for (let seed = 1; seed <= 500; seed++) {
		const a = spreadOrder(cards, seededRandom(seed), keys);
		expect(spreadOrder(cards, seededRandom(seed), keys)).toEqual(a);
		expect(new Set(a).size).toBe(cards.length);
		orders.add(a.map((x) => `${x.kind}${x.group}`).join());
		for (let i = 1; i < a.length; i++) if (a[i]!.kind === a[i - 1]!.kind || a[i]!.group === a[i - 1]!.group || (i > 1 && a[i]!.group === a[i - 2]!.group)) bad++;
	}
	expect(orders.size).toBe(500);
	// 偶爾最後剩下的幾張只能相鄰：平均每頁不到 1 處
	expect(bad / 500).toBeLessThan(1);
});
