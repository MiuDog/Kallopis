// 暖紙書房：寫作與閱讀筆記的書房，筆記本清單、正在寫的筆記與它的目錄、標籤。
import './parchment.css';
import { crumbs, icon, tr } from '../ui.js';

export default {
	title: { en: 'Reading notes', 'zh-Hant': '閱讀筆記' },
	html(lang, ns) {
		const t = tr(lang);
		const books = [[t('Inbox', '收件匣'), 12], [t('Reading notes', '閱讀筆記'), 38], [t('Essays', '散文草稿'), 7], [t('Recipes', '食譜'), 21], [t('Archive', '封存'), 0]];
		return `
		<div class="kp-scr-pa">
			<aside class="kp-scr-pa-side kp-scr-stack">
				<div class="kp-scr-row"><span class="avatar avatar-sm" role="img" aria-label="Mei">M</span><strong>${t('Mei’s study', '小梅的書房')}</strong></div>
				<label class="input-group input-group-sm"><span class="input-group-addon">${icon('search')}</span><input class="input-group-field" placeholder="${t('Search notes', '搜尋筆記')}" aria-label="${t('Search notes', '搜尋筆記')}"></label>
				<nav class="nav" aria-label="${t('Notebooks', '筆記本')}">
					<p class="nav-label">${t('Notebooks', '筆記本')}</p>
					${books.map(([n, c], i) => `<a class="nav-item" href="#" ${i === 1 ? 'aria-current="page"' : ''}>${icon(i === 4 ? 'inbox' : 'book')}${n}${c ? `<span class="nav-end">${c}</span>` : ''}</a>`).join('')}
				</nav>
				<button type="button" class="btn btn-sm">${icon('plus')}${t('New note', '新增筆記')}</button>
			</aside>
			<main class="kp-scr-pa-main kp-scr-stack">
				${crumbs([t('Reading notes', '閱讀筆記'), t('The Old Man and the Sea', '老人與海')], t('Path', '路徑'))}
				<h1 class="heading heading-xl">${t('Notes on The Old Man and the Sea', '《老人與海》讀後筆記')}</h1>
				<p class="kp-scr-muted">${t('Edited 2 hours ago · 1,240 words', '兩小時前編輯 · 1,240 字')}</p>
				<div class="editor">
					<div class="toolbar editor-toolbar" role="toolbar" aria-label="${t('Formatting', '格式')}">
						<button type="button" class="btn btn-quiet btn-sm" aria-pressed="true">${t('Bold', '粗體')}</button>
						<button type="button" class="btn btn-quiet btn-sm" aria-pressed="false">${t('Italic', '斜體')}</button>
						<span class="toolbar-separator" role="separator" aria-orientation="vertical"></span>
						<button type="button" class="btn btn-quiet btn-sm">${t('Quote', '引文')}</button>
						<button type="button" class="btn btn-quiet btn-sm">${t('Link', '連結')}</button>
					</div>
					<div class="editor-document" role="textbox" aria-multiline="true" aria-label="${t('Note', '筆記')}" contenteditable="true">
						<p class="editor-paragraph">${t('Santiago’s patience reads less like stubbornness than a kind of', '聖地牙哥的耐心，讀起來不像固執，比較像是一種')} <mark class="mark">${t('quiet respect for the sea', '對大海安靜的敬意')}</mark>${t('. The book never hurries him.', '。整本書從來不催他。')}</p>
						<p class="editor-paragraph">${t('Worth rereading the passage on the third day before the next book club.', '下次讀書會前，再讀一次第三天那段。')}</p>
					</div>
				</div>
				<figure class="quote">
					<blockquote class="quote-body"><p class="quote-text">${t('A man can be destroyed but not defeated.', '人可以被毀滅，但不能被打敗。')}</p></blockquote>
					<figcaption class="quote-source"><span><span class="quote-name">Ernest Hemingway</span>${t('The Old Man and the Sea', '老人與海')}</span></figcaption>
				</figure>
				<ul class="checklist">
					<li class="checklist-item"><label class="checklist-label"><input type="checkbox" class="checkbox" checked><span class="checklist-body"><span class="checklist-title">${t('Finish part two', '讀完第二部')}</span></span></label></li>
					<li class="checklist-item"><label class="checklist-label"><input type="checkbox" class="checkbox"><span class="checklist-body"><span class="checklist-title">${t('Write three questions for the club', '寫下三個讀書會問題')}</span></span></label></li>
					<li class="checklist-count">${t('done', '已完成')}</li>
				</ul>
			</main>
			<aside class="kp-scr-pa-aux kp-scr-stack">
				<nav class="toc" aria-label="${t('In this note', '這篇筆記')}">
					<p class="toc-title">${t('In this note', '這篇筆記')}</p>
					<ul class="toc-list"><li><a class="toc-link" href="#" aria-current="true">${t('First reading', '初讀')}</a></li><li><a class="toc-link" href="#">${t('The third day', '第三天')}</a></li><li><a class="toc-link" href="#">${t('Questions', '問題')}</a></li></ul>
				</nav>
				<div class="kp-scr-row" role="group" aria-label="${t('Tags', '標籤')}">${[t('Novel', '小說'), t('Book club', '讀書會'), t('Rereading', '重讀')].map((x, i) => `<label class="chip chip-sm"><input type="checkbox" class="chip-input" ${i < 2 ? 'checked' : ''}>${x}</label>`).join('')}</div>
				<article class="card card-flat"><div class="card-body"><dl class="data-list">
					<div class="data-list-item"><dt class="data-list-term">${t('Started', '開始')}</dt><dd class="data-list-value">${t('3 Dec', '12 月 3 日')}</dd></div>
					<div class="data-list-item"><dt class="data-list-term">${t('Pages', '頁數')}</dt><dd class="data-list-value">84 / 127</dd></div>
				</dl><progress class="progress progress-sm" value="84" max="127">66%</progress></div></article>
			</aside>
		</div>`;
	},
};
