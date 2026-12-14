// 左側風格面板：Studio 唯一的輸入區，直接從設計參數開始（不放風格標題與規則狀態列）；其餘 token 由產生器推導。範本在設計頁挑選。
// 每套風格都有淺色與深色兩組色，舞台跟著網頁的日夜切換；調參數時兩種模式都要通過規則。
// 字型只能從字型目錄挑選（開放授權、符合用途，R8）。
// 任何修改違反規則 R1～R8 都會被拒絕：滑桿停在最後一個合法值，右下角跳出提示列出規則編號與差距（RuleToast，Studio v2 規格 SV-04）。
// 設計包的匯入與匯出在頂列；使用（下載元件、套到頁面）不在 Studio，兩者解耦。
import { useMemo, useState, type CSSProperties } from 'react';
import { fontCatalog, tokens, type CatalogFont, type FontRole } from '../kit';
import {
	currentParams,
	FONT_LABELS,
	PARAM_SPECS,
	setFont,
	setMeta,
	setParam,
	setToken,
	usePackage,
	useRejection,
	type ParamKey,
} from '../theme/store';
import { ValueField } from './ValueField';
import { Dropdown, type DropdownGroup } from './Dropdown';

const SECTIONS: { title: string; keys: ParamKey[] }[] = [
	{ title: '主色', keys: ['brand.hue', 'brand.chroma', 'brand.lightness', 'brand.darkLightness', 'brand.darkChroma'] },
	{ title: '輔色', keys: ['status.info', 'status.success', 'status.warning', 'status.danger'] },
	{ title: '灰階', keys: ['neutral.hue', 'neutral.chroma', 'neutral.contrast', 'neutral.light', 'neutral.dark'] },
	{ title: '圓角與字級', keys: ['radius.scale', 'type.scale'] },
	{ title: '邊框與間距', keys: ['line.width', 'space.padding', 'space.gap'] },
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
	if (spec.unit === 'px') return `${v}px`;
	if (key === 'brand.lightness') return `${Math.round(v * 100)}%`;
	if (key === 'brand.darkLightness') return `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`;
	if (key.startsWith('neutral.light') || key.startsWith('neutral.dark')) return `${v > 0 ? '+' : ''}${(v * 100).toFixed(1)}%`;
	return v.toFixed(3);
};

export function StylePanel() {
	const pkg = usePackage();
	const rejection = useRejection();
	const params = currentParams(pkg) as unknown as Record<string, Record<string, number>>;

	return (
		<aside className="studio-panel" aria-label="風格">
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

			<section className="studio-panel-block" aria-label="字型">
				<div className="studio-panel-head">
					<strong>字型</strong>
				</div>
				{FONT_ORDER.map((role) => (
					<FontSelect key={role} role={role} value={pkg.fonts?.[role]?.family ?? ''} rejected={rejection?.what === FONT_LABELS[role]} />
				))}
			</section>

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
				style={{ '--fill': `${((value - spec.min) / (spec.max - spec.min)) * 100}%` } as CSSProperties}
				onChange={(e) => setParam(k, Number(e.target.value))}
				onDoubleClick={() => spec.unitValue !== undefined && setParam(k, spec.unitValue)}
			/>
		</div>
	);
}

// 字型：每個用途只列適合的字型，依類型分組；標題與數字字型可以不指定（沿用內文字型）
const FONT_ORDER: FontRole[] = ['body', 'title', 'mono', 'figures', 'cjk'];
const OPTIONAL: FontRole[] = ['title', 'figures'];
const CATEGORY: Record<CatalogFont['category'], string> = { sans: '無襯線', serif: '襯線', mono: '等寬', display: '展示', handwriting: '手寫' };
const fontGroups = (role: FontRole): DropdownGroup[] => {
	const fits = fontCatalog.filter((f) => f.roles.includes(role));
	const groups: DropdownGroup[] = (Object.keys(CATEGORY) as CatalogFont['category'][])
		.map((c) => ({ label: CATEGORY[c], options: fits.filter((f) => f.category === c).map((f) => ({ value: f.family, label: f.family })) }))
		.filter((g) => g.options.length);
	if (role === 'cjk') return [{ options: groups.flatMap((g) => g.options) }];
	if (OPTIONAL.includes(role)) groups.unshift({ options: [{ value: '', label: '同內文字型' }] });
	return groups;
};
const FONT_GROUPS = Object.fromEntries(FONT_ORDER.map((r) => [r, fontGroups(r)])) as Record<FontRole, DropdownGroup[]>;

function FontSelect({ role, value, rejected }: { role: FontRole; value: string; rejected: boolean }) {
	const label = FONT_LABELS[role];
	const license = fontCatalog.find((f) => f.family === value)?.license;
	return (
		<div className={`studio-param studio-font${rejected ? ' is-rejected' : ''}`}>
			<label>
				<span>{label}</span>
				{license && <output>{license}</output>}
			</label>
			<Dropdown label={label} value={value} groups={FONT_GROUPS[role]} onChange={(v) => setFont(role, v || null)} />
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
