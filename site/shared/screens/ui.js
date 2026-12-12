// 畫面預覽的共用小工具：跳脫、雙語文字、圖示與圖表。
// 這些工具只產生 master-ui 元件的標記；顏色一律取自所在風格的 token（var(--color-…)），不寫死任何色值或字型。
import { chartMarkup } from '../../../kit/vendor/master-ui/behaviors/chart.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// 雙語：tr(lang)('英文', '中文')；英文以外的語言一律用繁體中文
export const tr = (lang) => (en, zh) => esc(lang === 'en' ? en : zh);

// 圖示：16×16 細線，跟著文字顏色
const ICONS = {
	up: '<path d="M8 13V3M4 7l4-4 4 4"/>',
	down: '<path d="M8 3v10M4 9l4 4 4-4"/>',
	search: '<circle cx="7" cy="7" r="4"/><path d="M10 10l3 3"/>',
	plus: '<path d="M8 3v10M3 8h10"/>',
	more: '<circle cx="4" cy="8" r=".6"/><circle cx="8" cy="8" r=".6"/><circle cx="12" cy="8" r=".6"/>',
	play: '<path d="M5 3.5v9l7-4.5z"/>',
	pause: '<path d="M5.5 3.5v9M10.5 3.5v9"/>',
	file: '<path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3"/>',
	folder: '<path d="M2.5 4.5h4l1.5 1.5h5.5v6.5h-11z"/>',
	home: '<path d="M2.5 7.5L8 3l5.5 4.5V13h-11z"/>',
	chart: '<path d="M3 13V8M8 13V3M13 13V6"/>',
	gear: '<circle cx="8" cy="8" r="2"/><path d="M8 2v2M8 12v2M2 8h2M12 8h2M3.8 3.8l1.4 1.4M10.8 10.8l1.4 1.4M3.8 12.2l1.4-1.4M10.8 5.2l1.4-1.4"/>',
	bell: '<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3z"/><path d="M6.5 14h3"/>',
	heart: '<path d="M8 13s-5-3-5-6.5A2.5 2.5 0 0 1 8 5a2.5 2.5 0 0 1 5 1.5C13 10 8 13 8 13z"/>',
	star: '<path d="M8 2.5l1.7 3.6 3.8.5-2.8 2.6.7 3.8L8 11.2 4.6 13l.7-3.8L2.5 6.6l3.8-.5z"/>',
	grid: '<path d="M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z"/>',
	layers: '<path d="M8 2.5l5.5 3L8 8.5l-5.5-3z"/><path d="M2.5 8.5l5.5 3 5.5-3"/>',
	pen: '<path d="M3 13l1-3.5L11 2.5l2.5 2.5-7 7z"/>',
	move: '<path d="M8 2v12M2 8h12M8 2L6.5 3.5M8 2l1.5 1.5M8 14l-1.5-1.5M8 14l1.5-1.5"/>',
	frame: '<path d="M5 2v12M11 2v12M2 5h12M2 11h12"/>',
	text: '<path d="M3.5 4V3h9v1M8 3v10M6 13h4"/>',
	shape: '<rect x="3" y="3" width="10" height="10" rx="1"/>',
	code: '<path d="M6 4L2.5 8 6 12M10 4l3.5 4-3.5 4"/>',
	branch: '<circle cx="5" cy="3.5" r="1.5"/><circle cx="5" cy="12.5" r="1.5"/><circle cx="11" cy="6" r="1.5"/><path d="M5 5v6M11 7.5c0 2-6 1.5-6 3.5"/>',
	check: '<path d="M3 8.5l3 3 7-7"/>',
	clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
	pulse: '<path d="M2 8h3l1.5-4 3 8L11 8h3"/>',
	pill: '<rect x="2.5" y="5.5" width="11" height="5" rx="2.5"/><path d="M8 5.5v5"/>',
	user: '<circle cx="8" cy="5.5" r="2.5"/><path d="M3 13.5a5 5 0 0 1 10 0"/>',
	mic: '<rect x="6" y="2" width="4" height="7" rx="2"/><path d="M4 8a4 4 0 0 0 8 0M8 12v2"/>',
	video: '<rect x="2" y="4" width="9" height="8" rx="1.5"/><path d="M11 7l3-2v6l-3-2"/>',
	cut: '<circle cx="4.5" cy="11.5" r="1.5"/><circle cx="11.5" cy="11.5" r="1.5"/><path d="M5.5 10.5L12 3M10.5 10.5L4 3"/>',
	share: '<circle cx="4" cy="8" r="1.5"/><circle cx="12" cy="4" r="1.5"/><circle cx="12" cy="12" r="1.5"/><path d="M5.3 7.3l5.4-2.6M5.3 8.7l5.4 2.6"/>',
	book: '<path d="M8 4c-1.5-1-3.5-1.5-5.5-1.5v10c2 0 4 .5 5.5 1.5 1.5-1 3.5-1.5 5.5-1.5v-10C11.5 2.5 9.5 3 8 4zM8 4v10"/>',
	inbox: '<path d="M2.5 9l2-5.5h7l2 5.5v4h-11z"/><path d="M2.5 9h3.5l.5 1.5h3L10 9h3.5"/>',
	filter: '<path d="M2.5 3.5h11L9.5 8.5v4l-3 1.5V8.5z"/>',
	globe: '<circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c2 2 2 9 0 11M8 2.5c-2 2-2 9 0 11"/>',
	volume: '<path d="M3 6.5h2.5L9 3.5v9l-3.5-3H3z"/><path d="M11 6a3 3 0 0 1 0 4"/>',
	expand: '<path d="M3 6.5V3h3.5M13 6.5V3H9.5M3 9.5V13h3.5M13 9.5V13H9.5"/>',
};
export const icon = (name) => `<svg class="icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;

// 名字縮寫成頭像文字
export const initials = (name) => esc(name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase());

// 細線趨勢：數值依最小、最大值換成 0～100 的路徑
export function sparkline(values, label) {
	const min = Math.min(...values);
	const span = Math.max(...values) - min || 1;
	const pts = values.map((v, i) => [Math.round((i / (values.length - 1)) * 1000) / 10, Math.round((1 - (v - min) / span) * 1000) / 10]);
	const [lx, ly] = pts.at(-1);
	return `<span class="sparkline" role="img" aria-label="${esc(label)}"><svg class="sparkline-plot" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="sparkline-line" d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}"/></svg><span class="sparkline-dot" style="--x: ${lx}; --y: ${ly}"></span></span>`;
}

// 圖表：用 master-ui 自己的 chartMarkup 產生標記。
// 多條數列的顏色不用 master-ui 的固定類別色盤，改成所在風格的主色與狀態色（kp-scr-c-brand 等，定義在 screens.css）
export const CHART_COLORS = ['brand', 'info', 'success', 'warning', 'danger', 'ink'];
export function chart(config, { height, className = '' } = {}) {
	const markup = chartMarkup({ locale: 'en-US', toggle: false, ...config }).replace(/\bcategory-([a-z]+)\b/g, (m, c) => (CHART_COLORS.includes(c) ? `kp-scr-c-${c}` : m));
	const style = [height ? `--chart-height: ${height}` : '', config.series?.length === 1 && !config.series[0].category ? '--chart-color: var(--color-brand)' : ''].filter(Boolean).join('; ');
	return `<figure class="chart${className ? ` ${className}` : ''}"${style ? ` style="${style}"` : ''}>${markup}</figure>`;
}

// 插圖：沒有照片可用時，用所在風格的主色與狀態色畫抽象圖形，當作 figure 或播放器的畫面
const SHADES = { brand: 'var(--color-brand)', info: 'var(--color-info)', success: 'var(--color-success)', warning: 'var(--color-warning)', danger: 'var(--color-danger)', ink: 'var(--color-surface-inverse)', base: 'var(--color-surface-base)', tray: 'var(--color-surface-tray)' };
export function art(id, kind, label, [a = 'brand', b = 'info', c = 'ink'] = [], className = 'figure-media') {
	const g = `${id}-g`;
	const fill = (x, o = 1) => `style="fill: ${SHADES[x]}; opacity: ${o}"`;
	const shapes = {
		hills: `<rect width="320" height="200" style="fill: url(#${g})"/><path d="M0 150 C60 110 110 120 160 140 S260 100 320 120 V200 H0Z" ${fill(c, 0.35)}/><path d="M0 170 C80 140 150 160 220 150 S300 140 320 150 V200 H0Z" ${fill(c, 0.55)}/><circle cx="240" cy="60" r="22" ${fill('base', 0.8)}/>`,
		orbs: `<rect width="320" height="200" style="fill: url(#${g})"/><circle cx="90" cy="120" r="70" ${fill(b, 0.55)}/><circle cx="220" cy="80" r="56" ${fill(a, 0.6)}/><circle cx="250" cy="150" r="30" ${fill('base', 0.35)}/>`,
		stage: `<rect width="320" height="200" style="fill: url(#${g})"/><path d="M0 200 L120 70 L200 160 L250 110 L320 200Z" ${fill(c, 0.6)}/><circle cx="100" cy="50" r="14" ${fill('base', 0.9)}/><path d="M0 40 H320" style="stroke: ${SHADES[b]}; stroke-width: 2; opacity: 0.6"/>`,
		blocks: `<rect width="320" height="200" style="fill: url(#${g})"/><rect x="40" y="40" width="110" height="120" ${fill('base', 0.9)}/><rect x="170" y="40" width="110" height="56" ${fill(c, 0.8)}/><rect x="170" y="104" width="110" height="56" ${fill(b, 0.7)}/>`,
	};
	return `<svg class="${className}" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(label)}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color: ${SHADES[a]}"/><stop offset="1" style="stop-color: ${SHADES[b]}"/></linearGradient></defs>${shapes[kind] ?? shapes.hills}</svg>`;
}

// 麵包屑：最後一層是目前所在的頁面（文字已跳脫）
export const crumbs = (items, label) => `<nav aria-label="${label}"><ol class="breadcrumb">${items.map((x, i) => `<li class="breadcrumb-item"><a class="breadcrumb-link" href="#"${i === items.length - 1 ? ' aria-current="page"' : ''}>${x}</a></li>`).join('')}</ol></nav>`;

// 播放列：master-ui 的 player，媒體是沒有來源的 audio（不帶 controls，所以顯示自己的控制列）
export const playerBar = (label, elapsed, duration, value, t) => `<div class="player" role="group" aria-label="${label}">
	<audio class="player-media" preload="none"></audio>
	<div class="player-controls">
		<button type="button" class="player-button player-play" aria-label="${t('Play', '播放')}" aria-pressed="false">${icon('play')}</button>
		<span class="player-elapsed">${elapsed}</span>
		<input type="range" class="slider player-seek" min="0" max="100" step="any" value="${value}" aria-label="${t('Seek', '跳轉')}">
		<span class="player-duration">${duration}</span>
		<button type="button" class="player-button player-mute" aria-label="${t('Mute', '靜音')}" aria-pressed="false">${icon('volume')}</button>
	</div>
</div>`;
