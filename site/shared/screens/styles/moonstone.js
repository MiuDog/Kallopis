// Moonstone：master-ui 原本的示範情境，Atlas 部署平台的專案總覽，請求量圖表、部署紀錄與服務狀態。
import './moonstone.css';
import { chart, icon, tr } from '../ui.js';

export default {
	title: { en: 'Deployment overview', 'zh-Hant': '部署總覽' },
	html(lang, ns) {
		const t = tr(lang);
		const deploys = [['a91f3c2', t('Ready', '就緒'), 'badge-success', t('Fix cache headers', '修正快取標頭'), t('2m ago', '2 分鐘前')], ['7be04d1', t('Building', '建置中'), 'badge-info', t('Add Tokyo region', '新增東京區域'), t('8m ago', '8 分鐘前')], ['c3d11e9', t('Failed', '失敗'), 'badge-danger', t('Upgrade router', '升級路由'), t('1h ago', '1 小時前')]];
		const days = Array.from({ length: 30 }, (_, i) => i === 11 ? 'uptime-degraded' : '');
		return `
		<header class="navbar kp-scr-ms-bar">
			<a class="navbar-brand" href="#">Atlas</a>
			<nav class="navbar-nav" aria-label="${t('Project', '專案')}">${[t('Overview', '總覽'), t('Deployments', '部署'), t('Analytics', '分析'), t('Logs', '紀錄'), t('Settings', '設定')].map((n, i) => `<a class="navbar-link" href="#" ${i === 0 ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
			<div class="navbar-end"><button type="button" class="btn btn-sm">${t('Visit', '開啟網站')}</button><button type="button" class="btn btn-sm btn-primary">${t('Deploy', '部署')}</button></div>
		</header>
		<div class="kp-scr-ms">
			<section class="kp-scr-ms-hero card"><div class="card-body kp-scr-ms-hero-body">
				<div class="kp-scr-stack">
					<p class="kp-scr-muted">${t('Production', '正式環境')}</p>
					<h1 class="heading heading-lg">atlas.dev</h1>
					<div class="kp-scr-row"><span class="badge badge-dot badge-success">${t('Ready', '就緒')}</span><span class="kp-scr-muted">${icon('branch')} main · a91f3c2</span></div>
					<dl class="data-list"><div class="data-list-item"><dt class="data-list-term">${t('Regions', '區域')}</dt><dd class="data-list-value">${t('14 regions', '14 個區域')}</dd></div><div class="data-list-item"><dt class="data-list-term">${t('Build time', '建置時間')}</dt><dd class="data-list-value">48s</dd></div></dl>
				</div>
				<div class="kp-scr-stack kp-scr-grow">
					<div class="kp-scr-row kp-scr-spread"><p class="card-title">${t('Requests', '請求數')}</p><div class="segmented segmented-sm" role="radiogroup" aria-label="${t('Range', '區間')}">${['24h', '7d', '30d'].map((x, i) => `<label class="segmented-item"><input type="radio" class="segmented-input" name="${ns}-r" ${i === 1 ? 'checked' : ''}>${x}</label>`).join('')}</div></div>
					${chart({ type: 'bar', label: t('Requests per day, thousands', '每日請求數（千）'), labels: [t('Mon', '一'), t('Tue', '二'), t('Wed', '三'), t('Thu', '四'), t('Fri', '五'), t('Sat', '六'), t('Sun', '日')], series: [{ name: t('Requests', '請求'), values: [182, 204, 198, 231, 247, 160, 142] }], current: 4 }, { height: '9rem' })}
				</div>
			</div></section>
			<div class="kp-scr-ms-cols">
				<article class="card"><header class="card-header"><h3 class="card-title">${t('Recent deployments', '最近部署')}</h3></header>
					<div class="card-body"><ul class="list">${deploys.map(([sha, st, b, msg, when]) => `<li class="list-row"><span class="badge badge-sm badge-dot ${b}">${st}</span><div class="list-body"><p class="list-title">${msg}</p><p class="list-description"><code class="code">${sha}</code></p></div><span class="list-end">${when}</span></li>`).join('')}</ul></div>
				</article>
				<article class="card"><header class="card-header"><h3 class="card-title">${t('Status, last 30 days', '近 30 天狀態')}</h3><p class="card-description">99.98% ${t('uptime', '可用率')}</p></header>
					<div class="card-body kp-scr-stack"><ol class="uptime" aria-label="API">${days.map((d, i) => `<li class="uptime-day ${d}">${t('Day', '第')} ${i + 1}</li>`).join('')}</ol>
					<label class="field">${t('Bandwidth this month', '本月頻寬')}<meter class="meter" min="0" max="100" low="70" high="90" optimum="0" value="64"></meter></label></div>
				</article>
			</div>
		</div>`;
	},
};
