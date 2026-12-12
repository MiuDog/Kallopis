// 液態玻璃：空間影音首頁，滿版景深畫面上的玻璃浮層、片單輪播與懸浮操控列。
import './spatial-glass.css';
import { art, icon, playerBar, tr } from '../ui.js';

export default {
	title: { en: 'Immersive media home', 'zh-Hant': '沉浸式影音首頁' },
	html(lang, ns) {
		const t = tr(lang);
		const shows = [[t('Northern Lights', '北極光'), t('Nature · 4K', '自然 · 4K'), 'orbs'], [t('Deep Blue', '深藍'), t('Ocean · 3D', '海洋 · 3D'), 'hills'], [t('City at Dusk', '黃昏城市'), t('Travel', '旅行'), 'stage'], [t('Studio Live', '錄音室現場'), t('Music', '音樂'), 'blocks']];
		const apps = [['home', t('Home', '首頁')], ['video', t('Watch', '影片')], ['mic', t('Listen', '音樂')], ['grid', t('Apps', 'App')], ['gear', t('Settings', '設定')]];
		return `
		<div class="kp-scr-sg">
			<div class="kp-scr-sg-backdrop">${art(`${ns}-bg`, 'orbs', t('Aurora backdrop', '極光背景'), ['brand', 'info', 'ink'], 'kp-scr-sg-bg')}</div>
			<div class="kp-scr-sg-content">
				<header class="kp-scr-row kp-scr-spread">
					<nav class="segmented" role="radiogroup" aria-label="${t('Browse', '瀏覽')}">${[t('For you', '為你推薦'), t('Movies', '電影'), t('Spaces', '空間')].map((x, i) => `<label class="segmented-item"><input type="radio" class="segmented-input" name="${ns}-tab" ${i === 0 ? 'checked' : ''}>${x}</label>`).join('')}</nav>
					<div class="kp-scr-row"><button type="button" class="btn btn-pill btn-sm btn-square" aria-label="${t('Search', '搜尋')}">${icon('search')}</button><span class="avatar avatar-sm" role="img" aria-label="Mia">M</span></div>
				</header>
				<section class="kp-scr-sg-hero kp-scr-stack">
					<span class="badge badge-pill">${t('New immersive film', '全新沉浸影片')}</span>
					<h1 class="heading heading-display">${t('Northern Lights', '北極光')}</h1>
					<p class="kp-scr-sg-dek">${t('Stand under the aurora in Tromsø, in a space that wraps all the way around you.', '站在特羅姆瑟的極光下，畫面從四面八方包圍你。')}</p>
					<div class="kp-scr-row"><button type="button" class="btn btn-primary btn-pill">${icon('play')}${t('Play', '播放')}</button><button type="button" class="btn btn-pill">${icon('plus')}${t('My list', '我的片單')}</button></div>
				</section>
				<section class="kp-scr-sg-panel kp-scr-stack" aria-label="${t('Up next', '接著看')}">
					<p class="card-title">${t('Up next', '接著看')}</p>
					<div class="carousel carousel-3" role="region" aria-label="${t('Up next', '接著看')}" tabindex="0">${shows.map(([n, d, a], i) => `<article class="carousel-slide card card-interactive"><div class="card-media">${art(`${ns}-${i}`, a, n, i % 2 ? ['info', 'brand', 'ink'] : ['brand', 'info', 'base'])}</div><header class="card-header"><h3 class="card-title">${n}</h3><p class="card-description">${d}</p></header></article>`).join('')}</div>
					${playerBar(t('Northern Lights trailer', '北極光預告'), '0:42', '2:10', 32, t)}
				</section>
				<nav class="dock kp-scr-sg-dock" aria-label="${t('Apps', 'App')}">${apps.map(([i, n], k) => `<a class="dock-item" href="#" ${k === 1 ? 'aria-current="page"' : ''}><span class="icon-frame icon-frame-lg">${icon(i)}</span><span class="dock-label">${n}</span></a>`).join('')}</nav>
			</div>
		</div>`;
	},
};
