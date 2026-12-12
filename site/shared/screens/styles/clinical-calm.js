// 醫療潔淨：門診病歷畫面，病人資訊、生命徵象趨勢、過敏警示、今日排程與用藥。
import './clinical-calm.css';
import { icon, sparkline, tr } from '../ui.js';

export default {
	title: { en: 'Patient chart', 'zh-Hant': '門診病歷' },
	html(lang) {
		const t = tr(lang);
		const vitals = [[t('Heart rate', '心率'), '72', 'bpm', [74, 76, 73, 75, 71, 72], t('steady', '穩定')], [t('Blood pressure', '血壓'), '118/76', 'mmHg', [124, 122, 121, 119, 120, 118], t('down 6', '下降 6')], ['SpO₂', '98', '%', [97, 98, 97, 98, 98, 98], t('steady', '穩定')], [t('Temperature', '體溫'), '36.7', '°C', [37.2, 37.0, 36.9, 36.8, 36.7, 36.7], t('normal', '正常')]];
		const meds = [['Metformin', '500 mg', t('twice a day', '一日兩次')], ['Atorvastatin', '20 mg', t('at night', '睡前')], ['Vitamin D3', '1000 IU', t('daily', '每日')]];
		return `
		<div class="kp-scr-cc">
			<header class="kp-scr-cc-head kp-scr-row kp-scr-spread">
				<div class="kp-scr-row"><span class="avatar avatar-lg" role="img" aria-label="${t('Wang Hsiu-ying', '王秀英')}">${t('WH', '王')}</span><div class="kp-scr-stack kp-scr-cc-name"><h1 class="heading heading-lg">${t('Wang Hsiu-ying', '王秀英')}</h1><p class="kp-scr-muted">${t('F · 58 · MRN 0042-1187 · Room 3', '女 · 58 歲 · 病歷號 0042-1187 · 3 診')}</p></div></div>
				<div class="kp-scr-row"><span class="badge badge-info">${t('Type 2 diabetes', '第二型糖尿病')}</span><span class="badge badge-outline">${t('Follow-up', '回診')}</span><button type="button" class="btn btn-sm btn-primary">${icon('pen')}${t('New note', '新增病程')}</button></div>
			</header>
			<div class="alert alert-danger kp-scr-cc-alert" role="alert"><div class="alert-body"><p class="alert-title">${t('Allergy: penicillin', '過敏：盤尼西林')}</p><p class="alert-description">${t('Rash and swelling, recorded 2019.', '2019 年記錄出疹與腫脹。')}</p></div></div>
			<section class="kp-scr-cc-vitals" aria-label="${t('Vital signs', '生命徵象')}">
				${vitals.map(([l, v, u, s, d]) => `<article class="card card-flat"><div class="card-body kp-scr-stack"><div class="stat"><p class="stat-label">${l}</p><div class="stat-row"><p class="stat-value">${v}<span class="stat-unit">${u}</span></p></div><p class="stat-description">${d}</p></div>${sparkline(s, `${l}: ${d}`)}</div></article>`).join('')}
			</section>
			<div class="kp-scr-cc-cols">
				<article class="card"><header class="card-header"><h3 class="card-title">${t('HbA1c over the year', '一年內糖化血色素')}</h3><p class="card-description">${t('Target below 7.0%', '目標低於 7.0%')}</p></header>
				<div class="card-body"><dl class="data-list data-list-ruled">${[[t('Dec 2026', '2026 年 12 月'), '6.8%'], [t('Sep 2026', '2026 年 9 月'), '7.1%'], [t('Jun 2026', '2026 年 6 月'), '7.4%']].map(([a, b]) => `<div class="data-list-item"><dt class="data-list-term">${a}</dt><dd class="data-list-value">${b}</dd></div>`).join('')}</dl></div></article>
				<article class="card"><header class="card-header"><h3 class="card-title">${t('Medications', '用藥')}</h3></header>
				<div class="card-body"><ul class="list">${meds.map(([n, d, f]) => `<li class="list-row"><span class="icon-frame icon-frame-sm icon-frame-info">${icon('pill')}</span><div class="list-body"><p class="list-title">${n} ${d}</p><p class="list-description">${f}</p></div></li>`).join('')}</ul></div></article>
				<article class="card"><header class="card-header"><h3 class="card-title">${t('Today', '今天')}</h3></header>
				<div class="card-body"><ol class="timeline">${[[t('Blood test', '抽血'), '08:40', t('Results in', '報告已出')], [t('Consultation', '看診'), '10:15', t('Now', '進行中')], [t('Dietitian', '營養諮詢'), '11:00', t('Booked', '已預約')]].map(([a, b, c], i) => `<li class="timeline-item" ${i === 1 ? 'aria-current="true"' : ''}><span class="timeline-marker"></span><div class="timeline-body"><p class="timeline-title">${a}</p><p class="timeline-description">${c}</p><time class="timeline-time">${b}</time></div></li>`).join('')}</ol></div></article>
			</div>
		</div>`;
	},
};
