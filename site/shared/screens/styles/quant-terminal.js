// 金融終端：高密度的交易畫面，自選清單、價格走勢、委託簿與下單面板，數字等寬對齊。
import './quant-terminal.css';
import { chart, icon, sparkline, tr } from '../ui.js';

export default {
	title: { en: 'Trading terminal', 'zh-Hant': '交易終端' },
	html(lang, ns) {
		const t = tr(lang);
		const watch = [['TSM', '1,085.00', '+1.86%', [3, 4, 4, 5, 7, 6, 8]], ['NVDA', '182.40', '+0.92%', [5, 4, 6, 6, 7, 7, 8]], ['AAPL', '231.12', '-0.41%', [8, 7, 7, 6, 6, 5, 5]], ['MSFT', '503.77', '+0.18%', [4, 5, 4, 5, 5, 6, 6]], ['2317.TW', '214.50', '-1.12%', [7, 6, 6, 5, 4, 4, 3]]];
		const asks = [['1,087.0', '42'], ['1,086.5', '118'], ['1,086.0', '75']];
		const bids = [['1,085.0', '96'], ['1,084.5', '210'], ['1,084.0', '64']];
		const row = (p, q, cls) => `<tr class="table-row"><td class="table-cell table-numeric ${cls}">${p}</td><td class="table-cell table-numeric">${q}</td></tr>`;
		return `
		<div class="kp-scr-qt kp-scr-figures">
			<header class="kp-scr-qt-top kp-scr-row kp-scr-spread">
				<div class="kp-scr-row"><strong>TSM</strong><span class="kp-scr-qt-px">1,085.00</span><span class="badge badge-sm badge-success">+19.80 +1.86%</span></div>
				<div class="kp-scr-row kp-scr-muted"><span class="badge badge-sm badge-dot badge-success">${t('Market open', '開盤中')}</span><span>${t('Vol', '量')} 18.4M</span><span>${t('Hi', '高')} 1,091.5</span><span>${t('Lo', '低')} 1,062.0</span></div>
			</header>
			<aside class="kp-scr-qt-watch">
				<table class="table table-compact table-interactive" aria-label="${t('Watchlist', '自選清單')}">
					<thead><tr class="table-row"><th class="table-heading" scope="col">${t('Symbol', '代號')}</th><th class="table-heading" scope="col">${t('Trend', '走勢')}</th><th class="table-heading table-numeric" scope="col">${t('Last', '成交')}</th><th class="table-heading table-numeric" scope="col">%</th></tr></thead>
					<tbody>${watch.map(([s, p, c, v], i) => `<tr class="table-row" ${i === 0 ? 'aria-selected="true"' : ''}><th class="table-cell table-primary" scope="row">${s}</th><td class="table-cell kp-scr-qt-spark ${c.startsWith('-') ? 'kp-scr-qt-down' : 'kp-scr-qt-up'}">${sparkline(v, `${s} ${c}`)}</td><td class="table-cell table-numeric">${p}</td><td class="table-cell table-numeric ${c.startsWith('-') ? 'kp-scr-qt-down' : 'kp-scr-qt-up'}">${c}</td></tr>`).join('')}</tbody>
				</table>
			</aside>
			<main class="kp-scr-qt-main kp-scr-stack">
				<div class="kp-scr-row kp-scr-spread">
					<div class="segmented segmented-sm" role="radiogroup" aria-label="${t('Range', '區間')}">${['1D', '5D', '1M', '6M', '1Y'].map((x, i) => `<label class="segmented-item"><input type="radio" class="segmented-input" name="${ns}-range" ${i === 0 ? 'checked' : ''}>${x}</label>`).join('')}</div>
					<div class="kp-scr-row"><button type="button" class="btn btn-xs btn-quiet">${icon('chart')}${t('Indicators', '指標')}</button><button type="button" class="btn btn-xs btn-quiet">${icon('expand')}</button></div>
				</div>
				${chart({ type: 'area', label: t('TSM price today', 'TSM 今日股價'), labels: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00'], min: 1060, max: 1095, series: [{ name: 'TSM', values: [1065.2, 1068.5, 1072.0, 1070.4, 1077.8, 1081.2, 1079.6, 1084.0, 1085.0], category: 'success' }], current: 8 }, { height: '15rem' })}
				<div class="kp-scr-qt-stats">
					${[[t('Open', '開盤'), '1,066.0'], [t('Prev close', '昨收'), '1,065.2'], ['P/E', '24.8'], [t('Mkt cap', '市值'), '28.1T']].map(([l, v]) => `<div class="stat"><p class="stat-label">${l}</p><p class="stat-value">${v}</p></div>`).join('')}
				</div>
			</main>
			<aside class="kp-scr-qt-side kp-scr-stack">
				<table class="table table-compact" aria-label="${t('Order book', '委託簿')}">
					<thead><tr class="table-row"><th class="table-heading table-numeric" scope="col">${t('Price', '價格')}</th><th class="table-heading table-numeric" scope="col">${t('Size', '張數')}</th></tr></thead>
					<tbody>${asks.map(([p, q]) => row(p, q, 'kp-scr-qt-down')).join('')}${bids.map(([p, q]) => row(p, q, 'kp-scr-qt-up')).join('')}</tbody>
				</table>
				<form class="kp-scr-stack" aria-label="${t('Order', '下單')}">
					<div class="segmented" role="radiogroup" aria-label="${t('Side', '買賣')}"><label class="segmented-item"><input type="radio" class="segmented-input" name="${ns}-side" checked>${t('Buy', '買進')}</label><label class="segmented-item"><input type="radio" class="segmented-input" name="${ns}-side">${t('Sell', '賣出')}</label></div>
					<label class="field">${t('Limit price', '限價')}<input class="input input-sm" value="1,085.00"></label>
					<label class="field">${t('Quantity', '數量')}<input class="input input-sm" value="2"></label>
					<button type="button" class="btn btn-sm btn-primary">${t('Review order', '檢查委託')}</button>
				</form>
			</aside>
		</div>`;
	},
};
