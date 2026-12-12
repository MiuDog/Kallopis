// 企業清晰：管理後台的審批頁，篩選、可勾選的資料表、分頁，以及選取項目的審批流程。
import './enterprise-clarity.css';
import { crumbs, icon, initials, tr } from '../ui.js';

export default {
	title: { en: 'Approvals console', 'zh-Hant': '審批後台' },
	html(lang, ns) {
		const t = tr(lang);
		const rows = [['PO-2291', t('Laptops for design team', '設計組筆電採購'), 'Lin Wei', 'NT$486,000', 'badge-warning', t('Pending', '待審')], ['PO-2290', t('Annual Figma licence', 'Figma 年度授權'), 'Ada Lovelace', 'NT$128,400', 'badge-info', t('In review', '審核中')], ['PO-2287', t('Conference booth', '展會攤位'), 'Alan Turing', 'NT$302,000', 'badge-success', t('Approved', '已核准')], ['PO-2284', t('Office chairs', '辦公椅'), 'Grace Hopper', 'NT$94,500', 'badge-danger', t('Rejected', '已退回')], ['PO-2281', t('Cloud credits', '雲端額度'), 'Lin Wei', 'NT$210,000', 'badge-success', t('Approved', '已核准')]];
		const nav = [['home', t('Dashboard', '總覽')], ['inbox', t('Approvals', '審批')], ['user', t('Members', '成員')], ['chart', t('Reports', '報表')], ['gear', t('Settings', '設定')]];
		return `
		<div class="kp-scr-ec">
			<aside class="kp-scr-ec-side">
				<p class="kp-scr-ec-org kp-scr-row"><span class="avatar avatar-sm avatar-square" role="img" aria-label="Northwind">N</span><strong>Northwind</strong></p>
				<nav class="nav" aria-label="${t('Admin', '後台')}">${nav.map(([i, n], k) => `<a class="nav-item" href="#" ${k === 1 ? 'aria-current="page"' : ''}>${icon(i)}${n}${k === 1 ? '<span class="nav-end">12</span>' : ''}</a>`).join('')}</nav>
			</aside>
			<main class="kp-scr-ec-main kp-scr-stack">
				${crumbs([t('Finance', '財務'), t('Approvals', '審批')], t('Path', '路徑'))}
				<div class="kp-scr-row kp-scr-spread"><h1 class="heading heading-lg">${t('Purchase approvals', '採購審批')}</h1><button type="button" class="btn btn-sm btn-primary">${icon('plus')}${t('New request', '新增申請')}</button></div>
				<div class="kp-scr-row">
					<label class="input-group input-group-sm kp-scr-ec-search"><span class="input-group-addon">${icon('search')}</span><input class="input-group-field" placeholder="${t('Search requests', '搜尋申請')}" aria-label="${t('Search requests', '搜尋申請')}"></label>
					<select class="select select-sm" aria-label="${t('Status', '狀態')}"><option class="select-option">${t('All statuses', '全部狀態')}</option><option class="select-option">${t('Pending', '待審')}</option></select>
					<select class="select select-sm" aria-label="${t('Department', '部門')}"><option class="select-option">${t('All departments', '全部部門')}</option></select>
				</div>
				<table class="table table-interactive">
					<thead><tr class="table-row"><th class="table-heading table-select" scope="col"><input type="checkbox" class="checkbox" aria-label="${t('Select all', '全選')}"></th><th class="table-heading" scope="col">${t('Request', '申請')}</th><th class="table-heading" scope="col">${t('Requester', '申請人')}</th><th class="table-heading" scope="col">${t('Status', '狀態')}</th><th class="table-heading table-numeric" scope="col">${t('Amount', '金額')}</th></tr></thead>
					<tbody>${rows.map(([id, what, who, amt, b, st], i) => `<tr class="table-row" ${i === 0 ? 'aria-selected="true"' : ''}><td class="table-cell table-select"><input type="checkbox" class="checkbox" aria-label="${id}" ${i === 0 ? 'checked' : ''}></td><th class="table-cell table-primary" scope="row">${what}<span class="kp-scr-muted"> · ${id}</span></th><td class="table-cell"><span class="kp-scr-row"><span class="avatar avatar-xs" role="img" aria-label="${who}">${initials(who)}</span>${who}</span></td><td class="table-cell"><span class="badge badge-sm badge-dot ${b}">${st}</span></td><td class="table-cell table-numeric">${amt}</td></tr>`).join('')}</tbody>
				</table>
				<div class="kp-scr-row kp-scr-spread"><span class="kp-scr-muted">${t('5 of 48 requests', '共 48 筆，顯示 5 筆')}</span><nav aria-label="${t('Pages', '分頁')}"><ol class="pagination">${[1, 2, 3].map((n) => `<li><a class="btn btn-quiet btn-square btn-sm" href="#" ${n === 1 ? 'aria-current="page"' : ''}>${n}</a></li>`).join('')}<li class="pagination-gap" aria-hidden="true">…</li><li><a class="btn btn-quiet btn-square btn-sm" href="#">10</a></li></ol></nav></div>
			</main>
			<aside class="kp-scr-ec-aux kp-scr-stack">
				<article class="card"><header class="card-header"><h3 class="card-title">PO-2291</h3><p class="card-description">${t('Laptops for design team', '設計組筆電採購')}</p></header>
				<div class="card-body kp-scr-stack">
					<ol class="steps steps-vertical"><li class="steps-item"><span class="steps-title">${t('Submitted', '已送出')}</span></li><li class="steps-item"><span class="steps-title">${t('Manager', '主管')}</span></li><li class="steps-item" aria-current="step"><span class="steps-title">${t('Finance', '財務')}</span></li><li class="steps-item"><span class="steps-title">${t('Paid', '付款')}</span></li></ol>
					<label class="field">${t('Comment', '意見')}<textarea class="input" rows="2">${t('Within this quarter’s budget.', '在本季預算內。')}</textarea></label>
				</div>
				<footer class="card-footer"><button type="button" class="btn btn-sm">${t('Send back', '退回')}</button><button type="button" class="btn btn-sm btn-primary">${t('Approve', '核准')}</button></footer></article>
			</aside>
		</div>`;
	},
};
