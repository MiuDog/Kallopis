// 設計頁瀑布流的擺放規則（純函式，不碰 DOM，方便用測試量排版結果）。
//
// 規則：
// 1. 每張卡的高度先對齊到固定格距（unit），所以各欄的高度都是格距的倍數，容易出現兩欄等高的位置。
// 2. 單欄卡照順序放進目前最矮的欄，卡片上方永遠緊貼上一張卡，不留白。
// 3. 跨欄卡（整個畫面）只放在它橫跨的幾欄剛好等高的位置；還沒有這種位置時，
//    從後面幾張單欄卡裡挑一張高度剛好補齊差距的先放，補齊了再放跨欄卡。
// 4. 跨欄卡之間至少隔 minGap 張單欄卡，而且下一張跨欄卡的頂端要低於上一張的底部，
//    畫面上不會有兩張整個畫面並排或擠在一起。
// 5. 等了一陣子還沒有剛好的位置，高度差在一兩格內才把較矮那欄最後一張單欄卡拉長補齊（stretched 會記下來）；
//    單欄卡都放完還是等不到時，這張改用一欄寬度呈現（narrowed），不硬塞、不留白。
// 6. 給了 seed 時：跨欄卡的目標位置改成「平均分段點 ± 隨機偏移」（見下方 targets），兩張之間仍至少隔欄數張單欄卡；
//    同樣高的等高位置有好幾個時也用 seed 挑一個。同一個 seed 每次結果都一樣，沒給 seed 時維持固定擺法。

/** 由 32 位元整數 seed 產生 0～1 亂數（mulberry32）；同一個 seed 每次都得到同一串數字 */
export function seededRandom(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
	};
}

/** Fisher–Yates 洗牌，回傳新陣列 */
export function shuffle(list, rand) {
	const out = [...list];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/**
 * 依 seed 排設計頁的卡片順序：先洗牌，再一張張挑，盡量讓相鄰兩張不同種類、前兩張不同風格，
 * 避免同一套風格或同一種卡擠在一起。
 * @template T
 * @param {T[]} list
 * @param {() => number} rand
 * @param {{ kind: (x: T) => string, group: (x: T) => string }} keys
 * @returns {T[]}
 */
export function spreadOrder(list, rand, { kind, group }) {
	const pool = shuffle(list, rand);
	const count = (key) => pool.reduce((m, x) => m.set(key(x), (m.get(key(x)) ?? 0) + 1), new Map());
	const kinds = count(kind);
	const groups = count(group);
	const out = [];
	while (pool.length) {
		const a = out.at(-1);
		const b = out.at(-2);
		const ok = (x) => (!a || (kind(x) !== kind(a) && group(x) !== group(a))) && (!b || group(x) !== group(b));
		// 剩最多的種類、風格優先，不然最後會剩一堆同種的卡只能擠在一起；同分時照洗牌後的順序
		let k = -1;
		let best = -1;
		pool.forEach((x, j) => {
			if (!ok(x)) return;
			const score = kinds.get(kind(x)) * pool.length + groups.get(group(x));
			if (score > best) [k, best] = [j, score];
		});
		const [x] = pool.splice(Math.max(0, k), 1);
		kinds.set(kind(x), kinds.get(kind(x)) - 1);
		groups.set(group(x), groups.get(group(x)) - 1);
		out.push(x);
	}
	return out;
}

/**
 * @param {{ h: number, span?: number, hNarrow?: number }[]} items 依順序的卡片與量到的自然高度；
 *   跨欄卡可另給 hNarrow（縮成一欄時的高度），真的找不到等高位置時改用一欄寬度呈現
 * @param {{ cols: number, gap?: number, unit?: number, lookahead?: number, reach?: number, seed?: number }} opts
 * @returns {{ cards: { col: number, span: number, top: number, h: number, stretched: number, narrowed: boolean }[], height: number, order: number[] }}
 */
export function planMasonry(items, { cols, gap = 16, unit = 32, lookahead = 12, reach, seed } = {}) {
	cols = Math.max(1, Math.floor(cols));
	reach ??= unit * 8;
	const quantize = (h) => Math.max(1, Math.ceil((Math.max(0, h) + gap) / unit)) * unit - gap;
	const spanOf = (i) => Math.max(1, Math.min(cols, items[i].span || 1));
	const H = items.map((it) => quantize(it.h));
	const singles = [];
	const wides = [];
	items.forEach((_, i) => (spanOf(i) > 1 ? wides : singles).push(i));
	const minGap = wides.length ? Math.max(cols, Math.floor(singles.length / (wides.length + 1))) : 0;
	const rand = seed === undefined ? null : seededRandom(seed);
	// 有 seed 時：W 張跨欄卡把單欄卡平均切成 W+1 段，第 k 張的目標是第 k+1 個分段點往前半段到往後一成之間的隨機一處
	// （放滿這麼多張單欄卡才開始找等高位置）；留在後面的單欄卡夠用來等等高位置，最後一張很少需要縮成一欄
	const seg = singles.length / (wides.length + 1);
	const targets = wides.map((_, k) => (rand ? Math.round(seg * (k + 0.5 + rand() * 0.6)) : 0));
	let wideCount = 0;
	let placed = 0;

	const cards = new Array(items.length);
	const order = [];
	const tops = Array(cols).fill(0);
	const last = Array(cols).fill(-1);
	const place = (i, col, span = spanOf(i), h = H[i]) => {
		const top = Math.max(...tops.slice(col, col + span));
		cards[i] = { col, span, top, h, stretched: 0, narrowed: span < spanOf(i) };
		order.push(i);
		for (let c = col; c < col + span; c++) {
			tops[c] = top + h + gap;
			last[c] = i;
		}
	};
	const shortest = () => tops.indexOf(Math.min(...tops));
	const minTop = () => Math.min(...tops);
	// 一個跨欄位置（從 c 起 span 欄）要補多少才等高；有一欄是空的或最後一張是跨欄卡就補不了
	const windowAt = (c, span) => {
		const win = tops.slice(c, c + span);
		const hi = Math.max(...win);
		let diff = 0;
		let fixable = true;
		for (let j = 0; j < span; j++) {
			if (win[j] === hi) continue;
			diff = Math.max(diff, hi - win[j]);
			const li = last[c + j];
			if (li < 0 || cards[li].span > 1) fixable = false;
		}
		return { c, hi, diff, fixable };
	};

	let sinceWide = 0;
	let wideFloor = 0;
	let waited = 0;
	const finishWide = (w) => {
		sinceWide = 0;
		wideFloor = cards[w].top + cards[w].h + gap;
		waited = 0;
		wideCount++;
	};
	while (singles.length || wides.length) {
		const ready = rand ? placed >= targets[wideCount] && (!wideCount || sinceWide >= cols) : sinceWide >= (wideCount ? minGap : 0);
		const wideDue = wides.length && (ready || !singles.length);
		if (!wideDue) {
			place(singles.shift(), shortest());
			sinceWide++;
			placed++;
			continue;
		}
		const w = wides[0];
		const span = spanOf(w);
		const floor = wideFloor;
		const limit = singles.length ? minTop() + reach : Infinity;
		const windows = [];
		for (let c = 0; c + span <= cols; c++) {
			const win = windowAt(c, span);
			if (win.hi >= floor && win.hi <= limit) windows.push(win);
		}

		// 3a. 已經有等高的位置：選最高（top 最小）的那一個；同樣高的有好幾個時，有 seed 就用 seed 挑
		const levels = windows.filter((x) => x.diff === 0).sort((a, b) => a.hi - b.hi);
		const ties = levels.filter((x) => x.hi === levels[0]?.hi);
		const level = rand && ties.length > 1 ? ties[Math.floor(rand() * ties.length)] : levels[0];
		if (level) {
			place(wides.shift(), level.c);
			finishWide(w);
			continue;
		}

		// 3b. 從後面幾張單欄卡挑一張高度剛好補齊兩欄高度差的
		let pick = null;
		for (let k = 0; k < Math.min(lookahead, singles.length) && !pick; k++) {
			const s = singles[k];
			for (const win of windows) {
				const low = tops.slice(win.c, win.c + span).map((t, j) => [t, win.c + j]).filter(([t]) => t < win.hi);
				if (low.length !== 1) continue;
				if (low[0][0] + H[s] + gap === win.hi && (!pick || win.hi < pick.hi)) pick = { k, col: low[0][1], hi: win.hi };
			}
		}
		if (pick) {
			place(singles.splice(pick.k, 1)[0], pick.col);
			sinceWide++;
			placed++;
			waited++;
			continue;
		}

		// 5. 等了 3 輪（欄數 × 3 張）還沒有：高度差在一格內就把較矮欄最後一張單欄卡拉長補齊；等到 6 輪或單欄卡放完，放寬到兩格
		const maxStretch = !singles.length || waited >= cols * 6 ? unit * 2 : waited >= cols * 3 ? unit : 0;
		const stretch = windows.filter((x) => x.fixable && x.diff <= maxStretch).sort((a, b) => a.hi - b.hi || a.diff - b.diff)[0];
		if (stretch) {
			for (let j = 0; j < span; j++) {
				const c = stretch.c + j;
				const d = stretch.hi - tops[c];
				if (!d) continue;
				cards[last[c]].h += d;
				cards[last[c]].stretched += d;
				tops[c] = stretch.hi;
			}
			place(wides.shift(), stretch.c);
			finishWide(w);
			continue;
		}

		// 還有單欄卡：照順序放下一張，挑放下去之後最接近等高的欄（只在目前最矮的幾欄裡挑，不讓某欄一路長高）
		if (singles.length) {
			const s = singles[0];
			let best = shortest();
			let bestScore = Infinity;
			const m = minTop();
			for (let c = 0; c < cols; c++) {
				if (tops[c] > m + reach / 2) continue;
				const saved = tops[c];
				tops[c] = saved + H[s] + gap;
				let score = Infinity;
				for (let c0 = Math.max(0, c - span + 1); c0 <= c && c0 + span <= cols; c0++) {
					const win = windowAt(c0, span);
					if (win.hi >= floor) score = Math.min(score, win.diff);
				}
				tops[c] = saved;
				if (score < bestScore || (score === bestScore && tops[c] < tops[best])) [best, bestScore] = [c, score];
			}
			place(singles.shift(), best);
			sinceWide++;
			placed++;
			waited++;
			continue;
		}

		// 單欄卡都放完了還是等不到：這張整個畫面改用一欄寬度，放進最矮的欄
		const narrow = wides.shift();
		place(narrow, shortest(), 1, quantize(items[narrow].hNarrow ?? items[narrow].h));
		finishWide(narrow);
	}
	return { cards, order, height: Math.max(0, Math.max(...tops) - gap) };
}
