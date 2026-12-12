// 設計畫布：設計工具，圖層、無色偏的灰畫布、選取框與高密度屬性面板，另一位協作者的游標也在畫面上。
import './studio-canvas.css';
import { art, icon, tr } from '../ui.js';

export default {
	title: { en: 'Design canvas', 'zh-Hant': '設計畫布' },
	html(lang, ns) {
		const t = tr(lang);
		const tools = [['move', t('Move', '移動')], ['frame', t('Frame', '畫框')], ['shape', t('Shape', '形狀')], ['text', t('Text', '文字')], ['pen', t('Pen', '鋼筆')]];
		const num = (label, value) => `<label class="field kp-scr-sc-num">${label}<input class="input input-sm" value="${value}"></label>`;
		return `
		<header class="kp-scr-sc-top kp-scr-row kp-scr-spread">
			<div class="toolbar" role="toolbar" aria-label="${t('Tools', '工具')}">${tools.map(([i, n], k) => `<button type="button" class="btn btn-quiet btn-sm btn-square" aria-pressed="${k === 0}" aria-label="${n}">${icon(i)}</button>`).join('')}</div>
			<strong>${t('Poster — Spring fair', '海報｜春日市集')}</strong>
			<div class="kp-scr-row"><span class="avatar-group"><span class="avatar avatar-xs" role="img" aria-label="Ada">AL</span><span class="avatar avatar-xs" role="img" aria-label="Kai">KW</span></span><button type="button" class="btn btn-sm btn-primary">${icon('share')}${t('Share', '分享')}</button></div>
		</header>
		<div class="kp-scr-sc">
			<aside class="kp-scr-sc-layers">
				<p class="kp-scr-muted">${t('Layers', '圖層')}</p>
				<ul class="tree" aria-label="${t('Layers', '圖層')}">
					<li><details class="tree-group" open><summary class="tree-item">${icon('frame')}${t('Poster A2', '海報 A2')}</summary><ul class="tree-sub">
						<li><a class="tree-item" href="#">${icon('text')}${t('Title', '標題')}</a></li>
						<li><a class="tree-item" href="#" aria-current="page">${icon('shape')}${t('Hero image', '主視覺')}</a></li>
						<li><a class="tree-item" href="#">${icon('shape')}${t('Date block', '日期色塊')}</a></li>
						<li><a class="tree-item" href="#">${icon('text')}${t('Footer', '頁尾')}</a></li>
					</ul></details></li>
					<li><a class="tree-item" href="#">${icon('frame')}${t('Instagram 1:1', 'Instagram 1:1')}</a></li>
				</ul>
			</aside>
			<main class="kp-scr-sc-canvas" aria-label="${t('Canvas', '畫布')}">
				<div class="kp-scr-sc-board">
					<p class="kp-scr-muted">${t('Poster A2', '海報 A2')}</p>
					<div class="kp-scr-sc-art">
						${art(ns, 'blocks', t('Poster artwork', '海報畫面'), ['brand', 'info', 'ink'], 'kp-scr-sc-img')}
						<span class="kp-scr-sc-sel" aria-hidden="true"></span>
						<div class="presence presence-3" style="--presence-x: 62%; --presence-y: 70%" aria-hidden="true"><span class="presence-name">Kai</span></div>
					</div>
				</div>
				<div class="kp-scr-sc-zoom kp-scr-row"><button type="button" class="btn btn-quiet btn-xs">−</button><span class="kp-scr-figures">68%</span><button type="button" class="btn btn-quiet btn-xs">+</button></div>
			</main>
			<aside class="kp-scr-sc-inspect kp-scr-stack">
				<nav class="tabs tabs-sm" aria-label="${t('Inspector', '屬性')}"><a class="tabs-item" href="#" aria-current="page">${t('Design', '設計')}</a><a class="tabs-item" href="#">${t('Prototype', '原型')}</a></nav>
				<p class="kp-scr-muted">${t('Hero image', '主視覺')}</p>
				<div class="kp-scr-sc-grid">${num('X', 120)}${num('Y', 96)}${num('W', 640)}${num('H', 420)}</div>
				<div class="segmented segmented-sm" role="radiogroup" aria-label="${t('Align', '對齊')}">${[t('Left', '靠左'), t('Center', '置中'), t('Right', '靠右')].map((x, i) => `<label class="segmented-item"><input type="radio" class="segmented-input" name="${ns}-align" ${i === 1 ? 'checked' : ''}>${x}</label>`).join('')}</div>
				<label class="field">${t('Opacity', '不透明度')}<input type="range" class="slider" value="86"></label>
				<fieldset class="fieldset"><legend class="fieldset-legend">${t('Fill', '填色')}</legend><div class="kp-scr-row" role="radiogroup" aria-label="${t('Fill', '填色')}">${['brand', 'info', 'success', 'warning', 'surface-inverse'].map((c, i) => `<label class="swatch swatch-sm" style="--swatch: var(--color-${c})"><input class="swatch-input" type="radio" name="${ns}-fill" aria-label="${c}" ${i === 0 ? 'checked' : ''}></label>`).join('')}</div></fieldset>
				<label class="field">${t('Blend', '混合模式')}<select class="select select-sm"><option class="select-option">${t('Normal', '一般')}</option><option class="select-option">${t('Multiply', '色彩增值')}</option></select></label>
			</aside>
		</div>`;
	},
};
