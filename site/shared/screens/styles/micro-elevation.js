// 微立體：長時間專注的研究工作台，檔案樹、分頁中的文件、引用來源與專注計時。
import './micro-elevation.css';
import { icon, tr } from '../ui.js';

export default {
	title: { en: 'Research desk', 'zh-Hant': '研究工作台' },
	html(lang) {
		const t = tr(lang);
		return `
		<div class="kp-scr-me">
			<aside class="kp-scr-me-side kp-scr-stack">
				<p class="kp-scr-muted">${t('Thesis · Chapter 3', '論文 · 第三章')}</p>
				<ul class="tree" aria-label="${t('Files', '檔案')}">
					<li><details class="tree-group" open><summary class="tree-item">${icon('folder')}${t('Drafts', '草稿')}</summary><ul class="tree-sub">
						<li><a class="tree-item" href="#" aria-current="page">${icon('file')}${t('3.2 Method.md', '3.2 研究方法.md')}</a></li>
						<li><a class="tree-item" href="#">${icon('file')}${t('3.3 Results.md', '3.3 研究結果.md')}</a></li>
					</ul></details></li>
					<li><details class="tree-group"><summary class="tree-item">${icon('folder')}${t('Sources', '文獻')}</summary><ul class="tree-sub"><li><a class="tree-item" href="#">${icon('file')}Lee 2021.pdf</a></li></ul></details></li>
					<li><a class="tree-item" href="#">${icon('file')}${t('Outline.md', '大綱.md')}</a></li>
				</ul>
			</aside>
			<main class="kp-scr-me-main kp-scr-stack">
				<nav class="tabs tabs-sm" aria-label="${t('Open files', '開啟的檔案')}"><a class="tabs-item" href="#" aria-current="page">${t('3.2 Method', '3.2 研究方法')}</a><a class="tabs-item" href="#">${t('3.3 Results', '3.3 研究結果')}</a><a class="tabs-item" href="#">${t('Outline', '大綱')}</a></nav>
				<article class="kp-scr-me-doc kp-scr-stack">
					<h2 class="heading heading-lg">${t('3.2 Method', '3.2 研究方法')}</h2>
					<p>${t('We followed 42 night-shift nurses for six weeks and logged how long each break actually lasted', '我們追蹤 42 位夜班護理師六週，記錄每次休息實際持續多久')}<a class="citation" href="#" aria-label="${t('Source 1', '來源 1')}">1</a>${t('. Breaks under ten minutes were counted separately.', '。不到十分鐘的休息另外計算。')}</p>
					<p>${t('Interviews were coded twice, by two of us working apart, and differences were settled with', '訪談由兩位研究者分開編碼兩次，差異再由')} <a class="mention" href="#">@Lin</a>${t(' as a third reader.', ' 擔任第三位讀者裁定。')}</p>
					<div class="alert alert-warning" role="status"><div class="alert-body"><p class="alert-title">${t('Missing citation', '缺少引用')}</p><p class="alert-description">${t('The coding guide in paragraph 2 has no source yet.', '第二段的編碼準則還沒有標注來源。')}</p></div></div>
				</article>
			</main>
			<aside class="kp-scr-me-aux kp-scr-stack">
				<article class="card"><div class="card-body kp-scr-stack">
					<p class="card-title">${t('Focus session', '專注時段')}</p>
					<time class="countdown" datetime="PT18M40S"><span class="countdown-unit"><span class="countdown-value">18</span> <span class="countdown-label">${t('minutes', '分')}</span></span><span class="countdown-unit"><span class="countdown-value">40</span> <span class="countdown-label">${t('seconds', '秒')}</span></span></time>
					<div class="kp-scr-row"><button type="button" class="btn btn-sm btn-primary">${icon('pause')}${t('Pause', '暫停')}</button><button type="button" class="btn btn-sm btn-quiet">${t('End', '結束')}</button></div>
				</div></article>
				<article class="card"><div class="card-body kp-scr-stack">
					<p class="card-title">${t('Today', '今天')}</p>
					<ul class="checklist">
						<li class="checklist-item"><label class="checklist-label"><input type="checkbox" class="checkbox" checked><span class="checklist-body"><span class="checklist-title">${t('Rewrite 3.2', '改寫 3.2')}</span></span></label></li>
						<li class="checklist-item"><label class="checklist-label"><input type="checkbox" class="checkbox"><span class="checklist-body"><span class="checklist-title">${t('Find source for coding guide', '找編碼準則的來源')}</span></span></label></li>
						<li class="checklist-item"><label class="checklist-label"><input type="checkbox" class="checkbox"><span class="checklist-body"><span class="checklist-title">${t('Send draft to advisor', '把草稿寄給指導教授')}</span></span></label></li>
					</ul>
				</div></article>
				<div class="kp-scr-row kp-scr-muted"><span class="kbd">⌘</span><span class="kbd">K</span>${t('Jump to file', '跳到檔案')}</div>
			</aside>
		</div>`;
	},
};
