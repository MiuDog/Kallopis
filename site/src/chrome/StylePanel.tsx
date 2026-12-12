// 左側風格面板：Studio 唯一的輸入區。看規則狀態、調設計參數；其餘 token 由產生器推導。範本在設計頁挑選。
// 任何修改違反規則 R1～R7 都會被拒絕：滑桿停在最後一個合法值，上方列出規則編號與差距（Studio v2 規格 SV-04）。
// 設計包的匯入與匯出在頂列；使用（下載元件、套到頁面）不在 Studio，兩者解耦。
import { useMemo, useState } from 'react';
import { RULES } from '../../../kit/lib/rules.mjs';
import { tokens } from '../kit';
import {
	clearRejection,
	currentParams,
	modifiedCount,
	PARAM_SPECS,
	resetAll,
	setMeta,
	setParam,
	setToken,
	usePackage,
	useRejection,
	type ParamKey,
} from '../theme/store';
import { ValueField } from './ValueField';

const SECTIONS: { title: string; keys: ParamKey[] }[] = [
	{ title: '主色', keys: ['brand.hue', 'brand.chroma', 'brand.lightness'] },
	{ title: '輔色', keys: ['status.info', 'status.success', 'status.warning', 'status.danger'] },
	{ title: '灰階', keys: ['neutral.hue', 'neutral.chroma', 'neutral.contrast', 'neutral.light', 'neutral.dark'] },
	{ title: '圓角與字級', keys: ['radius.scale', 'type.scale'] },
];
const SWATCH: Partial<Record<ParamKey, string>> = {
	'brand.hue': '--color-brand',
	'status.info': '--color-info',
	'status.success': '--color-success',
	'status.warning': '--color-warning',
	'status.danger': '--color-danger',
	'neutral.hue': '--color-surface-tray',
};

const fmt = (key: ParamKey, v: number) => {
	const spec = PARAM_SPECS[key]!;
	if (spec.unit === '°') return `${v > 0 && spec.min < 0 ? '+' : ''}${Math.round(v)}°`;
	if (spec.unit === '×') return `${v.toFixed(2)}×`;
	if (key === 'brand.lightness') return `${Math.round(v * 100)}%`;
	if (key.startsWith('neutral.light') || key.startsWith('neutral.dark')) return `${v > 0 ? '+' : ''}${(v * 100).toFixed(1)}%`;
	return v.toFixed(3);
};

export function StylePanel() {
	const pkg = usePackage();
	const rejection = useRejection();
	const params = currentParams(pkg) as unknown as Record<string, Record<string, number>>;
	const changed = modifiedCount(pkg);

	return (
		<aside className="studio-panel" aria-label="風格">
			<section className="studio-panel-block">
				<div className="studio-panel-head">
					<strong className="studio-panel-title">{pkg.name}</strong>
					{changed > 0 && (
						<button type="button" className="studio-text-btn" onClick={() => resetAll()}>
							還原 {changed} 項
						</button>
					)}
				</div>
			</section>

			<RuleStatus rejection={rejection} />

			{SECTIONS.map((section) => (
				<section className="studio-panel-block" key={section.title} aria-label={section.title}>
					<div className="studio-panel-head">
						<strong>{section.title}</strong>
					</div>
					{section.keys.map((key) => (
						<ParamSlider key={key} k={key} value={params[key.split('.')[0]!]![key.split('.')[1]!]!} rejected={rejection?.what === PARAM_SPECS[key]!.label} />
					))}
				</section>
			))}

			<details className="studio-panel-block studio-panel-more">
				<summary>
					<strong>進階：個別 token</strong>
				</summary>
				<Advanced />
			</details>

			<details className="studio-panel-block studio-panel-more">
				<summary>
					<strong>名稱與識別碼</strong>
				</summary>
				<div className="studio-advanced">
					<ValueField label="名稱" placeholder="" value={pkg.name} onCommit={(v) => setMeta({ name: v ?? pkg.name })} />
					<ValueField label="識別碼" hint="小寫英數與連字號，也是匯出的檔名" placeholder="" value={pkg.id} onCommit={(v) => setMeta({ id: v ?? pkg.id })} />
				</div>
			</details>
		</aside>
	);
}

function RuleStatus({ rejection }: { rejection: ReturnType<typeof useRejection> }) {
	if (!rejection)
		return (
			<p className="studio-rule-ok" role="status">
				<span aria-hidden="true">✓</span> 規則 R1～R7 全部通過
			</p>
		);
	const rules = rejection.rules.length ? rejection.rules : null;
	return (
		<div className="studio-rule-bad" role="alert">
			<div className="studio-panel-head">
				<strong>沒有套用「{rejection.what}」</strong>
				<button type="button" className="studio-text-btn" onClick={clearRejection}>
					知道了
				</button>
			</div>
			<ul>
				{rules
					? [...new Map(rules.map((v) => [`${v.rule}${v.tokens.join()}`, v])).values()].slice(0, 4).map((v) => (
							<li key={v.message}>
								<b title={(RULES as Record<string, string>)[v.rule]}>{v.rule}</b> {v.message.replace(/^R\d（[^）]*）：|^R\d：/, '')}
							</li>
						))
					: rejection.errors.slice(0, 4).map((e) => <li key={e}>{e}</li>)}
			</ul>
		</div>
	);
}

function ParamSlider({ k, value, rejected }: { k: ParamKey; value: number; rejected: boolean }) {
	const spec = PARAM_SPECS[k]!;
	const id = `param-${k.replace('.', '-')}`;
	const swatch = SWATCH[k];
	const hueTrack = k === 'brand.hue';
	return (
		<div className={`studio-param${rejected ? ' is-rejected' : ''}`}>
			<label htmlFor={id}>
				{swatch && <span className="studio-param-swatch" data-kp-style="studio" style={{ background: `var(${swatch})` }} aria-hidden="true" />}
				<span>{spec.label}</span>
				<output htmlFor={id}>{fmt(k, value)}</output>
			</label>
			<input
				id={id}
				type="range"
				className={`studio-range${hueTrack ? ' is-hue' : ''}`}
				min={spec.min}
				max={spec.max}
				step={spec.step}
				value={value}
				onChange={(e) => setParam(k, Number(e.target.value))}
				onDoubleClick={() => spec.unitValue !== undefined && setParam(k, spec.unitValue)}
			/>
		</div>
	);
}

// 進階：個別 token（灰階除外，灰階只能由參數調整，R5）
function Advanced() {
	const pkg = usePackage();
	const [q, setQ] = useState('');
	const list = useMemo(() => {
		const query = q.trim().toLowerCase();
		return tokens.filter((t) => (t.type === 'color' || t.type === 'dimension' || t.type === 'duration') && (query ? t.name.includes(query) : t.name in pkg.tokens)).slice(0, 24);
	}, [q, pkg.tokens]);
	return (
		<div className="studio-advanced">
			<input className="nav-search" type="search" placeholder="例如 brand、radius-chip" value={q} onChange={(e) => setQ(e.target.value)} aria-label="搜尋 token" />
			{list.map((t) => (
				<ValueField key={t.name} label={t.name} placeholder={(pkg.base === 'paper' ? t.paper : t.moonstone) ?? ''} value={pkg.tokens[t.name] ?? null} onCommit={(v) => setToken(t.name, v)} />
			))}
			{list.length === 0 && <p className="studio-muted">{q ? '沒有符合的 token。' : '還沒有手改的 token。'}</p>}
		</div>
	);
}
