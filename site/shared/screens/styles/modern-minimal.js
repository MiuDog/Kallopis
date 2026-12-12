// 編輯簡約：雜誌式長文頁，細線分隔、大標題、題圖、引言與文章目錄。
import './modern-minimal.css';
import { art, tr } from '../ui.js';

export default {
	title: { en: 'Long read', 'zh-Hant': '長篇文章' },
	html(lang, ns) {
		const t = tr(lang);
		return `
		<header class="navbar kp-scr-mm-bar">
			<a class="navbar-brand" href="#">${t('The Quiet Review', '靜讀評論')}</a>
			<nav class="navbar-nav" aria-label="${t('Sections', '欄目')}"><a class="navbar-link" href="#" aria-current="page">${t('Essays', '專文')}</a><a class="navbar-link" href="#">${t('Design', '設計')}</a><a class="navbar-link" href="#">${t('Cities', '城市')}</a><a class="navbar-link" href="#">${t('Archive', '過刊')}</a></nav>
			<div class="navbar-end"><button type="button" class="btn btn-sm">${t('Subscribe', '訂閱')}</button></div>
		</header>
		<article class="kp-scr-mm">
			<header class="kp-scr-mm-head kp-scr-stack">
				<p class="kp-scr-muted">${t('Essay · 12 min read', '專文 · 閱讀約 12 分鐘')}</p>
				<h1 class="heading heading-display">${t('The architecture of slowness', '慢的建築學')}</h1>
				<p class="kp-scr-mm-dek">${t('Why the buildings we remember are the ones that ask us to wait a little.', '為什麼我們記得的建築，總是讓人稍微等一下的那些。')}</p>
				<div class="kp-scr-row"><span class="avatar avatar-sm" role="img" aria-label="Iris Chen">IC</span><span>${t('By Iris Chen', '文／陳以莉')}</span><span class="kp-scr-muted">${t('12 December 2026', '2026 年 12 月 12 日')}</span></div>
			</header>
			<hr class="divider">
			<div class="kp-scr-mm-body">
				<nav class="toc kp-scr-mm-toc" aria-label="${t('In this essay', '本文段落')}">
					<p class="toc-title">${t('In this essay', '本文段落')}</p>
					<ul class="toc-list"><li><a class="toc-link" href="#" aria-current="true">${t('Thresholds', '門檻')}</a></li><li><a class="toc-link" href="#">${t('Light that moves', '會移動的光')}</a></li><li><a class="toc-link" href="#">${t('Rooms to linger', '讓人停留的房間')}</a></li></ul>
				</nav>
				<div class="kp-scr-mm-text kp-scr-stack">
					<figure class="figure">${art(ns, 'hills', t('Morning light over a courtyard', '晨光照進中庭'), ['tray', 'brand', 'ink'])}<figcaption class="figure-caption">${t('A courtyard in Kyoto at seven in the morning.', '早上七點的京都中庭。')}</figcaption></figure>
					<p>${t('A threshold is the smallest room in a house. It holds you for a second, long enough to change your pace before the next space begins.', '門檻是一棟房子裡最小的房間。它讓你停留一秒，剛好足以在下一個空間開始前，換一種步調。')}</p>
					<figure class="quote quote-lg"><blockquote class="quote-body"><p class="quote-text">${t('Good rooms do not compete for your attention; they return it to you.', '好的房間不搶你的注意力，而是把它還給你。')}</p></blockquote><figcaption class="quote-source"><span><span class="quote-name">${t('Tadao Ando', '安藤忠雄')}</span>${t('Lecture, 1995', '1995 年演講')}</span></figcaption></figure>
					<p>${t('The same is true of the light that moves across a wall through the afternoon: you only notice it if the room lets you stay.', '午後在牆上移動的光也是如此：只有房間願意讓你待著，你才會注意到它。')}</p>
				</div>
			</div>
		</article>`;
	},
};
