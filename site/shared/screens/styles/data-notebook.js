// 資料筆記：分析筆記本，程式儲存格、圖表輸出、資料表與核心狀態。
import './data-notebook.css';
import { chart, icon, tr } from '../ui.js';

export default {
	title: { en: 'Analysis notebook', 'zh-Hant': '分析筆記本' },
	html(lang) {
		const t = tr(lang);
		const cell = (n, code, out) => `<section class="kp-scr-dn-cell" aria-label="${t('Cell', '儲存格')} ${n}">
			<span class="kp-scr-dn-n kp-scr-muted">[${n}]</span>
			<div class="kp-scr-stack">
				<pre class="code-block" tabindex="0"><code>${code}</code></pre>
				${out}
			</div>
		</section>`;
		return `
		<header class="kp-scr-dn-top kp-scr-row kp-scr-spread">
			<div class="kp-scr-row"><strong>${t('rainfall-2026.ipynb', '2026 降雨分析.ipynb')}</strong><span class="badge badge-sm badge-dot badge-success">Python 3.13 · ${t('idle', '閒置')}</span></div>
			<div class="toolbar" role="toolbar" aria-label="${t('Notebook', '筆記本')}">
				<button type="button" class="btn btn-quiet btn-sm">${icon('play')}${t('Run all', '全部執行')}</button>
				<button type="button" class="btn btn-quiet btn-sm">${icon('plus')}${t('Cell', '儲存格')}</button>
				<span class="toolbar-separator" role="separator" aria-orientation="vertical"></span>
				<button type="button" class="btn btn-quiet btn-sm">${icon('share')}${t('Share', '分享')}</button>
			</div>
		</header>
		<div class="kp-scr-dn">
			<nav class="toc kp-scr-dn-toc" aria-label="${t('Outline', '大綱')}">
				<p class="toc-title">${t('Outline', '大綱')}</p>
				<ul class="toc-list"><li><a class="toc-link" href="#">${t('Load data', '載入資料')}</a></li><li><a class="toc-link" href="#" aria-current="true">${t('Monthly totals', '每月總量')}</a></li><li><a class="toc-link" href="#">${t('Stations', '測站比較')}</a></li></ul>
			</nav>
			<main class="kp-scr-stack kp-scr-dn-main">
				<h1 class="heading heading-lg">${t('Rainfall in Taipei, 2026', '2026 年臺北降雨')}</h1>
				${cell(3, `df = pd.read_csv("rain_2026.csv", parse_dates=["day"])\nmonthly = df.resample("ME", on="day").mm.sum()`, `<p class="kp-scr-muted">${t('365 rows × 4 columns · 18 ms', '365 列 × 4 欄 · 18 ms')}</p>`)}
				${cell(4, `monthly.plot(kind="bar")`, `<div class="kp-scr-dn-out">${chart({ type: 'bar', label: t('Rainfall per month, mm', '每月降雨量（mm）'), labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], series: [{ name: t('Rainfall', '降雨'), values: [86, 170, 180, 178, 230, 325, 245, 322, 360, 148, 84, 73] }], current: 8 }, { height: '11rem' })}</div>`)}
				${cell(5, `df.groupby("station").mm.agg(["sum", "max"]).head(3)`, `<table class="table table-compact"><thead><tr class="table-row"><th class="table-heading" scope="col">${t('station', '測站')}</th><th class="table-heading table-numeric" scope="col">sum</th><th class="table-heading table-numeric" scope="col">max</th></tr></thead><tbody>${[[t('Taipei', '臺北'), '2,401', '182'], [t('Zhuzihu', '竹子湖'), '4,388', '311'], [t('Xindian', '新店'), '2,976', '204']].map(([a, b, c]) => `<tr class="table-row"><th class="table-cell table-primary" scope="row">${a}</th><td class="table-cell table-numeric">${b}</td><td class="table-cell table-numeric">${c}</td></tr>`).join('')}</tbody></table>`)}
			</main>
		</div>`;
	},
};
