// 立體浮層：產品上線看板，色塊卡片浮在不同高度，加上看板欄位與團隊進度。
import './elevation.css';
import { icon, initials, tr } from '../ui.js';

export default {
	title: { en: 'Launch board', 'zh-Hant': '上線看板' },
	html(lang) {
		const t = tr(lang);
		const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson'];
		const cols = [
			[t('Planned', '規劃中'), [[t('Pricing page copy', '價格頁文案'), 'badge-info', t('Copy', '文案'), 0], [t('Onboarding emails', '新手引導信'), 'badge-info', t('Growth', '成長'), 1]]],
			[t('In progress', '進行中'), [[t('Checkout redesign', '結帳流程改版'), 'badge-warning', t('Design', '設計'), 2], [t('Usage dashboard', '用量儀表板'), 'badge-warning', t('Data', '資料'), 3], [t('Mobile nav', '手機導覽'), 'badge-warning', t('App', 'App'), 0]]],
			[t('Ready', '可上線'), [[t('Team invites', '團隊邀請'), 'badge-success', t('Core', '核心'), 1]]],
		];
		return `
		<div class="kp-scr-el">
			<header class="kp-scr-el-head kp-scr-row kp-scr-spread">
				<div class="kp-scr-stack kp-scr-el-title">
					<p class="kp-scr-muted">${t('Spring launch · Week 3 of 6', '春季上線 · 第 3 / 6 週')}</p>
					<h1 class="heading heading-lg">${t('Launch board', '上線看板')}</h1>
				</div>
				<div class="kp-scr-row">
					<span class="avatar-group">${people.map((p) => `<span class="avatar avatar-sm" role="img" aria-label="${p}">${initials(p)}</span>`).join('')}</span>
					<button type="button" class="btn btn-sm">${icon('share')}${t('Share', '分享')}</button>
					<button type="button" class="btn btn-sm btn-primary">${icon('plus')}${t('New card', '新增卡片')}</button>
				</div>
			</header>
			<div class="bento kp-scr-el-bento">
				<article class="card bento-wide"><div class="card-body kp-scr-stack">
					<p class="card-title">${t('Launch readiness', '上線準備度')}</p>
					<div class="kp-scr-row kp-scr-spread"><p class="stat-value">72%</p><span class="badge badge-success">${t('On track', '進度正常')}</span></div>
					<progress class="progress progress-lg" value="72" max="100">72%</progress>
				</div></article>
				<article class="card"><div class="card-body"><div class="stat"><p class="stat-label">${t('Open tasks', '待辦')}</p><div class="stat-row"><p class="stat-value">18</p><p class="stat-delta stat-delta-down">${icon('down')}6</p></div></div></div></article>
				<article class="card"><div class="card-body"><div class="stat"><p class="stat-label">${t('Days left', '剩餘天數')}</p><div class="stat-row"><p class="stat-value">23</p></div></div></div></article>
			</div>
			<div class="kanban kp-scr-el-board" role="group" aria-label="${t('Launch board', '上線看板')}">
				${cols.map(([name, items], c) => `<section class="kanban-column" aria-label="${name}">
					<header class="kanban-header"><h3 class="kanban-title">${name}</h3><span class="badge badge-sm badge-outline">${items.length}</span></header>
					<ol class="kanban-items">${items.map(([title, b, tag, who]) => `<li class="kanban-item"><article class="card card-interactive"><div class="card-body kp-scr-stack">
						<p class="card-title">${title}</p>
						<div class="kp-scr-row kp-scr-spread"><span class="badge badge-sm ${b}">${tag}</span><span class="avatar avatar-xs" role="img" aria-label="${people[who]}">${initials(people[who])}</span></div>
					</div></article></li>`).join('')}</ol>
				</section>`).join('')}
			</div>
		</div>`;
	},
};
