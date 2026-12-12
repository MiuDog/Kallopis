// 元件頁：用途 → 可切換 modifier 與寬度的即時預覽 → 標記（可複製）→ 規格（class、狀態、鍵盤、平台降級）→ 可調變數。
// 內容全部來自 master-ui 的規格檔，Studio 不另寫元件說明。
import { useMemo, useState } from 'react';
import { Stage } from '../catalog/Stage';
import { categoryLabels, kindLabels, rootClass, scriptLabels, type Contract, type ContractClass } from '../kit';
import { routeHref } from '../route';
import { setComponentProperty, usePackage } from '../theme/store';

const WIDTHS: { id: string; label: string; px: number | null }[] = [
	{ id: 'fill', label: '填滿', px: null },
	{ id: 'tablet', label: '768', px: 768 },
	{ id: 'phone', label: '375', px: 375 },
];

// 只處理有 of 的 modifier：切換時套用到範例中所有該 root／part 元素；沒動過的保持範例原貌
function applyModifiers(example: string, modifiers: ContractClass[], touched: Record<string, boolean>) {
	if (Object.keys(touched).length === 0) return example;
	const template = document.createElement('template');
	template.innerHTML = example;
	for (const m of modifiers) {
		if (!(m.name in touched)) continue;
		for (const el of template.content.querySelectorAll(`.${CSS.escape(m.of!)}`)) el.classList.toggle(m.name, touched[m.name]);
	}
	return template.innerHTML;
}

function initiallyOn(example: string, m: ContractClass) {
	return new RegExp(`class="[^"]*\\b${m.name}\\b`).test(example);
}

export function ComponentPage({ contract: c }: { contract: Contract }) {
	const modifiers = useMemo(() => c.classes.filter((k) => k.kind === 'modifier' && k.of), [c]);
	const [touched, setTouched] = useState<Record<string, boolean>>({});
	const [width, setWidth] = useState('fill');
	const [copied, setCopied] = useState(false);
	const html = useMemo(() => applyModifiers(c.example, modifiers, touched), [c, modifiers, touched]);
	const isOn = (m: ContractClass) => (m.name in touched ? touched[m.name]! : initiallyOn(c.example, m));

	const toggle = (m: ContractClass) => {
		const next = { ...touched, [m.name]: !isOn(m) };
		if (next[m.name] && m.exclusive) for (const other of modifiers) if (other !== m && other.exclusive === m.exclusive && other.of === m.of) next[other.name] = false;
		setTouched(next);
	};
	const copy = async () => {
		await navigator.clipboard?.writeText(html);
		setCopied(true);
		setTimeout(() => setCopied(false), 1600);
	};

	const groups = new Map<string, ContractClass[]>();
	for (const m of modifiers) {
		const key = m.exclusive ? `${m.of} · ${m.exclusive}` : m.of!;
		groups.set(key, [...(groups.get(key) ?? []), m]);
	}

	return (
		<article className="studio-component">
			<header className="studio-component-head">
				<nav aria-label="位置">
					<ol className="breadcrumb">
						<li className="breadcrumb-item">
							<a className="breadcrumb-link" href="#/">
								元件
							</a>
						</li>
						<li className="breadcrumb-item">
							<span className="breadcrumb-link" aria-current="page">
								{categoryLabels[c.category] ?? c.category}
							</span>
						</li>
					</ol>
				</nav>
				<h1 className="heading heading-xl">{c.title}</h1>
				<p className="lead">{c.description}</p>
				<div className="studio-badges">
					<span className="badge">
						<code>.{rootClass(c)}</code>
					</span>
					<span className={`badge ${c.script === 'required' ? 'badge-warning' : c.script === 'optional' ? 'badge-info' : ''}`}>{scriptLabels[c.script]}</span>
					{c.tier === 'layout' && <span className="badge">版面</span>}
				</div>
			</header>

			<section className="studio-section" aria-labelledby="preview-title">
				<div className="studio-section-head">
					<h2 className="heading heading-md" id="preview-title">
						預覽
					</h2>
					<div className="segmented segmented-sm" role="radiogroup" aria-label="預覽寬度">
						{WIDTHS.map((w) => (
							<label className="segmented-item" key={w.id}>
								<input type="radio" className="segmented-input" name="studio-width" checked={width === w.id} onChange={() => setWidth(w.id)} />
								{w.label}
							</label>
						))}
					</div>
				</div>
				{groups.size > 0 && (
					<div className="studio-modifiers">
						{[...groups].map(([key, items]) => (
							<div className="toolbar" role="toolbar" aria-label={`modifier：${key}`} key={key}>
								<span className="studio-muted studio-modifier-label">{key}</span>
								{items.map((m) => (
									<button key={m.name} type="button" className="btn btn-quiet btn-xs" aria-pressed={isOn(m)} title={m.description} onClick={() => toggle(m)}>
										{m.name}
									</button>
								))}
							</div>
						))}
						{Object.keys(touched).length > 0 && (
							<button type="button" className="btn btn-xs" onClick={() => setTouched({})}>
								還原範例
							</button>
						)}
					</div>
				)}
				<Stage html={html} width={WIDTHS.find((w) => w.id === width)?.px ?? null} label={`${c.title} 預覽`} />
				<div className="studio-code">
					<pre className="code-block" tabIndex={0}>
						<code>{html.trim()}</code>
					</pre>
					<button type="button" className="btn btn-sm studio-copy" onClick={copy}>
						{copied ? '已複製' : '複製標記'}
					</button>
				</div>
			</section>

			<section className="studio-section" aria-labelledby="use-title">
				<h2 className="heading heading-md" id="use-title">
					何時使用
				</h2>
				<p>{c.use}</p>
				{c.instead && c.instead.length > 0 && (
					<ul className="list">
						{c.instead.map((i) => (
							<li className="list-row" key={i.use + i.when}>
								<div className="list-body">
									<p className="list-title">{i.when}</p>
								</div>
								<a className="list-end link" href={routeHref({ page: 'component', id: i.use })}>
									改用 {i.use}
								</a>
							</li>
						))}
					</ul>
				)}
				{c.behavior && (
					<div className="alert alert-info" role="note">
						<div className="alert-body">
							<p className="alert-title">行為</p>
							<p className="alert-description">{c.behavior}</p>
						</div>
					</div>
				)}
			</section>

			<SpecTable title="class" heads={['名稱', '類型', '說明']} rows={c.classes.map((k) => [<code key="n">{k.name}</code>, kindLabels[k.kind] ?? k.kind, k.description])} />
			{c.states && c.states.length > 0 && <SpecTable title="狀態" heads={['狀態', '觸發', '說明']} rows={c.states.map((s) => [s.name, <code key="m">{s.mark}</code>, s.description])} />}
			{c.keyboard && c.keyboard.length > 0 && <SpecTable title="鍵盤" heads={['按鍵', '動作']} rows={c.keyboard.map((k) => [k.keys, k.action])} />}
			{c.platform && c.platform.length > 0 && <SpecTable title="平台功能與降級" heads={['功能', '不支援時']} rows={c.platform.map((p) => [p.feature, p.fallback])} />}
			{c.properties && c.properties.length > 0 && <Properties contract={c} />}
		</article>
	);
}

function SpecTable({ title, heads, rows }: { title: string; heads: string[]; rows: React.ReactNode[][] }) {
	return (
		<section className="studio-section" aria-label={title}>
			<h2 className="heading heading-md">{title}</h2>
			<div className="studio-table-wrap">
				<table className="table table-compact">
					<thead>
						<tr className="table-row">
							{heads.map((h) => (
								<th className="table-heading" scope="col" key={h}>
									{h}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map((row, i) => (
							<tr className="table-row" key={i}>
								{row.map((cell, j) =>
									j === 0 ? (
										<th className="table-cell table-primary" scope="row" key={j}>
											{cell}
										</th>
									) : (
										<td className="table-cell" key={j}>
											{cell}
										</td>
									),
								)}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}

// 可調變數：寫入設計包的 components，套用到整站（包含 Studio 自己的同名元件）
function Properties({ contract: c }: { contract: Contract }) {
	const pkg = usePackage();
	const values = pkg.components?.[c.name] ?? {};
	return (
		<section className="studio-section" aria-labelledby="props-title">
			<div className="studio-section-head">
				<h2 className="heading heading-md" id="props-title">
					可調變數
				</h2>
				<span className="studio-muted">寫進「{pkg.name}」，整站同名元件一起套用</span>
			</div>
			<div className="studio-props">
				{/* 少數規格在不同部件重複列同一個變數；設計包只存一個值，因此依名稱去重 */}
				{c.properties!.filter((p, i, all) => all.findIndex((q) => q.name === p.name) === i).map((p) => (
					<ValueField
						key={p.name}
						label={p.name}
						hint={p.description}
						placeholder={p.default ?? ''}
						value={values[p.name] ?? null}
						onCommit={(v) => setComponentProperty(c.name, p.name, v)}
					/>
				))}
			</div>
		</section>
	);
}

type FieldProps = { label: string; hint?: string; placeholder: string; value: string | null; onCommit: (value: string | null) => { ok: true } | { ok: false; errors: string[] } };

// 單值輸入：Enter 或離開時提交；不合法時顯示錯誤並保留草稿，套用中的值維持上一個合法值
export function ValueField({ label, hint, placeholder, value, onCommit }: FieldProps) {
	const [draft, setDraft] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const shown = draft ?? value ?? '';
	const commit = () => {
		if (draft === null) return;
		const next = draft.trim() === '' ? null : draft.trim();
		const result = onCommit(next);
		if (result.ok) {
			setDraft(null);
			setError(null);
		} else setError(result.errors.map((e) => e.replace(/^\[[^\]]+\] [^：]+：/, '')).join('；'));
	};
	return (
		<label className="field studio-value-field">
			<span className="studio-field-label">
				<code>{label}</code>
				{value !== null && (
					<button type="button" className="btn btn-quiet btn-xs" onClick={(e) => (e.preventDefault(), setDraft(null), setError(null), onCommit(null))}>
						還原
					</button>
				)}
			</span>
			<input className="input input-sm" value={shown} placeholder={placeholder} aria-invalid={error ? true : undefined} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />
			{error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
		</label>
	);
}
