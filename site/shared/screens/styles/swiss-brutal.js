// 瑞士粗獷：設計工作室的作品集首頁，巨大標題、嚴格網格、粗實線與跑馬燈。
import './swiss-brutal.css';
import { art, tr } from '../ui.js';

export default {
	title: { en: 'Studio portfolio', 'zh-Hant': '工作室作品集' },
	html(lang, ns) {
		const t = tr(lang);
		const works = [[t('Helvetica Now', 'Helvetica Now 展'), t('Exhibition', '展覽'), 'blocks', '2026'], [t('Zurich Transit', '蘇黎世交通'), t('Wayfinding', '導視'), 'stage', '2025'], [t('Grid Press', '網格出版社'), t('Identity', '識別'), 'orbs', '2025']];
		const clients = ['Vitra', 'MoMA', 'SBB', 'Lars Müller', 'Kunsthaus', 'Arte'];
		return `
		<header class="kp-scr-sb-bar">
			<a class="kp-scr-sb-logo" href="#">${t('Studio Raster', '格線工作室')}</a>
			<nav class="kp-scr-row" aria-label="${t('Main', '主要')}"><a class="link" href="#">${t('Work', '作品')}</a><a class="link" href="#">${t('About', '關於')}</a><a class="link" href="#">${t('Contact', '聯絡')}</a></nav>
		</header>
		<section class="kp-scr-sb-hero">
			<p class="kp-scr-sb-index kp-scr-figures">01</p>
			<h1 class="heading heading-display kp-scr-sb-title">${t('Form follows information.', '形式追隨資訊。')}</h1>
			<div class="kp-scr-stack kp-scr-sb-side">
				<p>${t('We design type, signage and books for institutions that have something to say.', '我們為有話要說的機構設計字體、標誌系統與書籍。')}</p>
				<div class="kp-scr-row"><a class="btn btn-primary" href="#">${t('See the work', '看作品')}</a><span class="badge badge-outline">${t('Taking projects for 2027', '接受 2027 年委託')}</span></div>
			</div>
		</section>
		<div class="marquee kp-scr-sb-marquee" role="group" aria-label="${t('Clients', '客戶')}">
			<ul class="marquee-track">${clients.map((c) => `<li>${c}</li>`).join('')}</ul>
			<ul class="marquee-track" aria-hidden="true" inert>${clients.map((c) => `<li>${c}</li>`).join('')}</ul>
		</div>
		<section class="kp-scr-sb-grid" aria-label="${t('Selected work', '精選作品')}">
			${works.map(([name, kind, a, y], i) => `<article class="card card-interactive kp-scr-sb-work">
				<div class="card-media">${art(`${ns}-${i}`, a, name, i === 0 ? ['brand', 'warning', 'ink'] : i === 1 ? ['ink', 'brand', 'base'] : ['base', 'brand', 'ink'])}</div>
				<header class="card-header"><h3 class="card-title">${name}</h3><p class="card-description">${kind} · <span class="kp-scr-figures">${y}</span></p></header>
			</article>`).join('')}
		</section>`;
	},
};
