// Paper：平面細線的帳號設定頁，左側分類、個人資料表單、通知偏好與危險操作區。
import './paper.css';
import { icon, tr } from '../ui.js';

export default {
	title: { en: 'Account settings', 'zh-Hant': '帳號設定' },
	html(lang, ns) {
		const t = tr(lang);
		const nav = [['user', t('Profile', '個人資料')], ['bell', t('Notifications', '通知')], ['globe', t('Language & region', '語言與地區')], ['gear', t('Security', '安全性')], ['file', t('Billing', '帳單')]];
		const notes = [[t('Comments on my work', '我的作品有新留言'), true], [t('Weekly summary', '每週摘要'), true], [t('Product news', '產品消息'), false]];
		return `
		<div class="kp-scr-pp">
			<aside class="kp-scr-pp-side kp-scr-stack">
				<h2 class="heading heading-sm">${t('Settings', '設定')}</h2>
				<nav class="nav" aria-label="${t('Settings', '設定')}">${nav.map(([i, n], k) => `<a class="nav-item" href="#" ${k === 0 ? 'aria-current="page"' : ''}>${icon(i)}${n}</a>`).join('')}</nav>
			</aside>
			<main class="kp-scr-pp-main kp-scr-stack">
				<header class="kp-scr-stack kp-scr-pp-head"><h1 class="heading heading-lg">${t('Profile', '個人資料')}</h1><p class="kp-scr-muted">${t('This is how others see you across the workspace.', '工作區裡其他人看到的你。')}</p></header>
				<section class="kp-scr-pp-sec">
					<div class="kp-scr-row"><span class="avatar avatar-xl" role="img" aria-label="Lin Wei">LW</span><div class="kp-scr-row"><button type="button" class="btn btn-sm">${t('Upload photo', '上傳照片')}</button><button type="button" class="btn btn-sm btn-quiet">${t('Remove', '移除')}</button></div></div>
					<div class="kp-scr-pp-grid">
						<label class="field">${t('Full name', '姓名')}<input class="input" value="${t('Lin Wei', '林蔚')}"></label>
						<label class="field">${t('Username', '使用者名稱')}<div class="input-group"><span class="input-group-addon">@</span><input class="input-group-field" value="linwei"></div></label>
						<label class="field kp-scr-pp-full">${t('Bio', '簡介')}<textarea class="input" rows="2">${t('Designer in Taipei. Type, maps and tea.', '住在臺北的設計師，喜歡字體、地圖和茶。')}</textarea><span class="field-hint">${t('Up to 160 characters.', '最多 160 字。')}</span></label>
						<label class="field">${t('Time zone', '時區')}<select class="select"><option class="select-option">${t('Taipei (UTC+8)', '臺北（UTC+8）')}</option></select></label>
						<fieldset class="fieldset"><legend class="fieldset-legend">${t('Profile visibility', '個人資料可見範圍')}</legend><div class="kp-scr-row">${[t('Everyone', '所有人'), t('Workspace', '工作區成員'), t('Only me', '只有我')].map((x, i) => `<label class="check"><input type="radio" class="radio" name="${ns}-vis" ${i === 1 ? 'checked' : ''}> ${x}</label>`).join('')}</div></fieldset>
					</div>
				</section>
				<section class="kp-scr-pp-sec">
					<h2 class="heading heading-sm">${t('Email me about', '寄 Email 通知我')}</h2>
					${notes.map(([n, on]) => `<label class="check kp-scr-pp-toggle"><span>${n}</span><input type="checkbox" role="switch" class="switch" ${on ? 'checked' : ''}></label>`).join('')}
				</section>
				<div class="kp-scr-row kp-scr-pp-actions"><button type="button" class="btn">${t('Cancel', '取消')}</button><button type="button" class="btn btn-primary">${t('Save changes', '儲存變更')}</button></div>
			</main>
		</div>`;
	},
};
