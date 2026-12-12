// 網頁的日夜模式（和首頁相同：預設淺色，只跟站內切換，不跟系統）。
// 外框讀 html[data-klp-mode]；舞台在設計包明暗為「跟隨」時跟著這個值。
// 狀態存在 localStorage（與首頁共用 kallopis-mode），在主頁、設計頁與 Studio 之間切換時保持一致。
import { useSyncExternalStore } from 'react';

export type Mode = 'light' | 'dark';

const listeners = new Set<() => void>();
let mode: Mode = 'light';
const MODE_KEY = 'kallopis-mode';

export function storedMode(): Mode | null {
	try {
		const v = localStorage.getItem(MODE_KEY);
		return v === 'dark' || v === 'light' ? v : null;
	} catch {
		return null;
	}
}

export function setMode(next: Mode) {
	mode = next;
	try {
		localStorage.setItem(MODE_KEY, next);
	} catch {
		// 無法寫入（隱私模式）時只影響這一頁
	}
	document.documentElement.dataset.klpMode = next;
	for (const listener of listeners) listener();
}

export function useMode(): Mode {
	return useSyncExternalStore(
		(cb) => {
			listeners.add(cb);
			return () => listeners.delete(cb);
		},
		() => mode,
		() => mode,
	);
}

// 和首頁相同的圓形展開過場；不支援或偏好減少動態時直接切換
export function toggleMode(from: HTMLElement) {
	const next: Mode = mode === 'light' ? 'dark' : 'light';
	if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return setMode(next);
	const rect = from.getBoundingClientRect();
	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;
	const end = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
	document.startViewTransition(() => setMode(next)).ready.then(() => {
		document.documentElement.animate(
			{ clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${end}px at ${cx}px ${cy}px)`] },
			{ duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
		);
	});
}
