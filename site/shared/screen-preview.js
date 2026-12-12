// 畫面預覽：一個完整的工作區畫面（Atlas 工作區）加上一列常用元件，用來看一套風格套在整個畫面上的樣子。
// 設計頁的「整個畫面」卡片與 Studio 舞台的第一個群組共用這份標記；版面依容器寬度（container query）切換桌面、平板、手機。
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const REP_TEXT = {
	en: { ws: 'Atlas Workspace', nav: ['Overview', 'Deployments', 'Domains', 'Analytics', 'Settings'], tabs: ['Activity', 'Usage', 'Logs'], share: 'Share', publish: 'Publish', stats: [['Requests', '1.28M', '12.4%'], ['Latency', '84 ms', '3.1%'], ['Errors', '0.02%', '0.4%']], cols: ['Project', 'Region', 'Status', 'Requests'], rows: [['Atlas', 'Tokyo', 'Ready', '1,284,019'], ['Borealis', 'Frankfurt', 'Building', '94,201'], ['Cirrus', 'Oregon', 'Ready', '402,118'], ['Delta', 'Singapore', 'Failed', '12,904']], sel: 'Selected', auto: 'Auto deploy', build: 'Build 3 of 5', views: ['List', 'Board'], people: [['Ada Lovelace', 'Owner'], ['Alan Turing', 'Admin']], alertTitle: 'Preview ready', alertBody: 'Open the preview to review changes.' },
	'zh-Hant': { ws: 'Atlas 工作區', nav: ['總覽', '部署', '網域', '分析', '設定'], tabs: ['動態', '用量', '紀錄'], share: '分享', publish: '發布', stats: [['請求數', '1.28M', '12.4%'], ['延遲', '84 ms', '3.1%'], ['錯誤率', '0.02%', '0.4%']], cols: ['專案', '區域', '狀態', '請求數'], rows: [['Atlas', '東京', '就緒', '1,284,019'], ['Borealis', '法蘭克福', '建置中', '94,201'], ['Cirrus', '奧勒岡', '就緒', '402,118'], ['Delta', '新加坡', '失敗', '12,904']], sel: '目前選取', auto: '自動部署', build: '建置 3 / 5', views: ['清單', '看板'], people: [['Ada Lovelace', '擁有者'], ['Alan Turing', '管理員']], alertTitle: '預覽已就緒', alertBody: '打開預覽檢查這次的變更。' },
};
const STATUS_BADGE = ['badge-success', 'badge-info', 'badge-success', 'badge-danger'];
export const upIcon = '<svg class="icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4"/></svg>';
const repState = { nav: 0, tab: 0, row: 0 };

export function repHtml(styleId, lang = 'zh-Hant') {
	const r = REP_TEXT[lang] ?? REP_TEXT.en;
	const row = r.rows[repState.row];
	return `
	<div class="window kp-rep-window">
		<div class="window-bar">
			<span class="window-controls" aria-hidden="true"><span></span><span></span><span></span></span>
			<span class="window-title">${esc(r.ws)}</span>
		</div>
		<div class="window-body kp-rep">
			<div class="kp-rep-bar">
				<div class="kp-rep-brand"><span class="avatar avatar-sm avatar-square" role="img" aria-label="Atlas">A</span><strong>${esc(r.ws)}</strong><span class="badge badge-sm badge-dot badge-success">${esc(styleId)}</span></div>
				<div class="kp-rep-actions">
					<div class="segmented segmented-sm" role="radiogroup" aria-label="View">${r.views.map((v, i) => `<label class="segmented-item"><input type="radio" class="segmented-input" name="rep-view" ${i === 0 ? 'checked' : ''}>${esc(v)}</label>`).join('')}</div>
					<button type="button" class="btn btn-sm">${esc(r.share)}</button>
					<button type="button" class="btn btn-sm btn-primary">${esc(r.publish)}</button>
				</div>
			</div>
			<div class="kp-rep-body">
				<aside class="kp-rep-side">
					<nav class="nav" aria-label="Workspace">${r.nav.map((n, i) => `<a class="nav-item" href="#" data-rep-nav="${i}" ${i === repState.nav ? 'aria-current="page"' : ''}>${esc(n)}${i === 1 ? '<span class="nav-end">4</span>' : ''}</a>`).join('')}</nav>
				</aside>
				<section class="kp-rep-main">
					<h3 class="heading kp-rep-heading">${esc(r.nav[repState.nav])}</h3>
					<nav class="tabs tabs-sm" aria-label="Section">${r.tabs.map((n, i) => `<a class="tabs-item" href="#" data-rep-tab="${i}" ${i === repState.tab ? 'aria-current="page"' : ''}>${esc(n)}</a>`).join('')}</nav>
					<div class="kp-rep-stats">${r.stats.map(([l, v, d]) => `<div class="card card-flat"><div class="card-body"><div class="stat"><p class="stat-label">${esc(l)}</p><div class="stat-row"><p class="stat-value">${esc(v)}</p><p class="stat-delta stat-delta-up">${upIcon}${esc(d)}</p></div></div></div></div>`).join('')}</div>
					<table class="table table-interactive">
						<thead><tr class="table-row">${r.cols.map((c, i) => `<th class="table-heading${i === 3 ? ' table-numeric' : ''}" scope="col">${esc(c)}</th>`).join('')}</tr></thead>
						<tbody>${r.rows.map((x, i) => `<tr class="table-row" data-rep-row="${i}" ${i === repState.row ? 'aria-selected="true"' : ''}><th class="table-cell table-primary" scope="row">${esc(x[0])}</th><td class="table-cell">${esc(x[1])}</td><td class="table-cell"><span class="badge badge-sm badge-dot ${STATUS_BADGE[i]}">${esc(x[2])}</span></td><td class="table-cell table-numeric">${esc(x[3])}</td></tr>`).join('')}</tbody>
					</table>
				</section>
				<aside class="kp-rep-aux">
					<article class="card">
						<header class="card-header"><h3 class="card-title">${esc(row[0])}</h3><p class="card-description">${esc(r.sel)} · ${esc(row[1])}</p></header>
						<div class="card-body"><ul class="list">${r.people.map(([n, role]) => `<li class="list-row"><span class="avatar avatar-sm" role="img" aria-label="${esc(n)}">${esc(n.split(' ').map((w) => w[0]).join(''))}</span><div class="list-body"><p class="list-title">${esc(n)}</p></div><span class="list-end">${esc(role)}</span></li>`).join('')}</ul></div>
					</article>
					<label class="check"><input type="checkbox" role="switch" class="switch" checked> ${esc(r.auto)}</label>
					<label class="field">${esc(r.build)}<progress class="progress" value="3" max="5">60%</progress></label>
					<div class="alert alert-info" role="status"><div class="alert-body"><p class="alert-title">${esc(r.alertTitle)}</p><p class="alert-description">${esc(r.alertBody)}</p></div></div>
				</aside>
			</div>
		</div>
	</div>`;
}

const DOCK_TEXT = {
	en: { actions: 'Actions', forms: 'Forms', feedback: 'Feedback', data: 'Data', primary: 'Primary', secondary: 'Secondary', quiet: 'Quiet', synced: 'Synced', draft: 'Draft', name: 'Project name', notify: 'Email notifications', storage: '7.4 of 10 GB used', saved: 'Changes saved', topics: ['Design', 'Research', 'Ops'] },
	'zh-Hant': { actions: '動作', forms: '表單', feedback: '回饋', data: '資料', primary: '主要', secondary: '次要', quiet: '安靜', synced: '已同步', draft: '草稿', name: '專案名稱', notify: 'Email 通知', storage: '已使用 7.4 / 10 GB', saved: '變更已儲存', topics: ['設計', '研究', '維運'] },
};
export function dockHtml(lang = 'zh-Hant') {
	const d = DOCK_TEXT[lang] ?? DOCK_TEXT.en;
	const tile = (title, body) => `<div class="kp-dock-tile"><p class="kp-dock-head">${esc(title)}</p>${body}</div>`;
	return `<div class="kp-dock-grid">
		${tile(d.actions, `<div class="kp-row"><button type="button" class="btn btn-primary btn-sm">${esc(d.primary)}</button><button type="button" class="btn btn-sm">${esc(d.secondary)}</button><button type="button" class="btn btn-quiet btn-sm">${esc(d.quiet)}</button></div><div class="kp-row"><span class="badge badge-dot badge-success">${esc(d.synced)}</span><span class="badge badge-outline">${esc(d.draft)}</span><span class="kbd">⌘S</span></div>`)}
		${tile(d.forms, `<label class="field">${esc(d.name)}<input class="input input-sm" value="Kallopis"></label><label class="check"><input type="checkbox" role="switch" class="switch" checked> ${esc(d.notify)}</label>`)}
		${tile(d.feedback, `<div class="alert alert-success" role="status"><div class="alert-body"><p class="alert-title">${esc(d.saved)}</p></div></div><label class="field">${esc(d.storage)}<meter class="meter" min="0" max="10" low="6" high="9" optimum="0" value="7.4"></meter></label>`)}
		${tile(d.data, `<div class="kp-row" role="group" aria-label="Topics">${d.topics.map((x, i) => `<label class="chip"><input type="checkbox" class="chip-input" ${i === 0 ? 'checked' : ''}>${esc(x)}</label>`).join('')}</div><div class="kp-row"><span class="avatar-group"><span class="avatar avatar-sm" role="img" aria-label="Ada">AL</span><span class="avatar avatar-sm" role="img" aria-label="Alan">AT</span><span class="avatar avatar-sm" role="img" aria-label="Grace">GH</span></span><span class="spinner spinner-sm" role="status" aria-label="Loading"></span></div>`)}
	</div>`;
}

// 完整畫面：工作區視窗加上元件列，和原本風格頁的「畫面預覽」相同
export function screenHtml(styleId, lang = 'zh-Hant') {
	return `<div class="kp-screen"><div class="kp-rep-stage">${repHtml(styleId, lang)}</div><div class="kp-dock">${dockHtml(lang)}</div></div>`;
}
