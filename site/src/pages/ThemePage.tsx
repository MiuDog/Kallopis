// 主題編輯：左側是設計包資訊、明暗與 212 個 master-ui token（依型別篩選、可搜尋），右側固定一塊樣本舞台即時反映。
// 外框是 Kallopis 設計；只有樣本舞台換膚。
// 色彩多以 light-dark(淺, 深) 寫成，這裡拆成淺色、深色兩格分別編輯。
import { useMemo, useState } from 'react';
import { Specimen } from '../catalog/Specimen';
import { baseTokenValue, tokens, type Base, type TokenInfo, type TokenType } from '../kit';
import { splitLightDark } from '../../../kit/lib/package.mjs';
import { importPackage, modifiedCount, resetAll, setMeta, setToken, usePackage, type Result } from '../theme/store';
import type { Scheme } from '../kit';
import { ValueField } from './ComponentPage';
import { useMode } from '../chrome/mode';

const TYPES: { id: TokenType | 'all' | 'changed'; label: string }[] = [
	{ id: 'all', label: '全部' },
	{ id: 'color', label: '色彩' },
	{ id: 'shadow', label: '陰影' },
	{ id: 'dimension', label: '尺寸' },
	{ id: 'fontFamily', label: '字型' },
	{ id: 'duration', label: '動態' },
	{ id: 'changed', label: '已修改' },
];
const SCHEMES: { id: Scheme; label: string }[] = [
	{ id: 'auto', label: '跟隨網頁' },
	{ id: 'light', label: '固定淺色' },
	{ id: 'dark', label: '固定深色' },
];
const BASES: { id: Base; label: string; note: string }[] = [
	{ id: 'moonstone', label: 'Moonstone', note: '有光源的立體材質' },
	{ id: 'paper', label: 'Paper', note: '平面、細線、較小圓角' },
];

export function ThemePage() {
	const pkg = usePackage();
	const [type, setType] = useState<(typeof TYPES)[number]['id']>('all');
	const [query, setQuery] = useState('');
	const q = query.trim().toLowerCase();
	const list = useMemo(
		() =>
			tokens.filter((t) => {
				if (type === 'changed') {
					if (!(t.name in pkg.tokens)) return false;
				} else if (type === 'duration') {
					if (t.type !== 'duration' && t.type !== 'easing') return false;
				} else if (type === 'fontFamily') {
					if (t.type !== 'fontFamily' && t.type !== 'fontWeight') return false;
				} else if (type !== 'all' && t.type !== type) return false;
				return !q || t.name.includes(q) || t.usedBy.some((u) => u.includes(q));
			}),
		[type, q, pkg.tokens],
	);
	const changed = modifiedCount(pkg);

	return (
		<div className="studio-theme">
			<div className="studio-theme-main">
				<header className="ref-stage-header">
					<div>
						<span className="pub-eyebrow">THEME</span>
						<h1>主題編輯</h1>
						<p>只記下和基準不同的值。改動立即套用到右邊的樣本舞台，並自動存在這個瀏覽器。</p>
					</div>
				</header>

				<section className="studio-card" aria-labelledby="meta-title">
					<h2 className="studio-h2" id="meta-title">
						設計包
					</h2>
					<div className="studio-meta">
						<MetaField label="名稱" value={pkg.name} onCommit={(v) => setMeta({ name: v })} />
						<MetaField label="識別碼" hint="小寫英數與連字號，用於檔名" value={pkg.id} onCommit={(v) => setMeta({ id: v })} />
					</div>
					<div className="studio-option-row">
						<span className="studio-option-label">基準材質</span>
						<div className="lang-tabs" role="radiogroup" aria-label="基準材質">
							{BASES.map((b) => (
								<button key={b.id} type="button" className="mini-tab" role="radio" aria-checked={pkg.base === b.id} aria-selected={pkg.base === b.id} title={b.note} onClick={() => setMeta({ base: b.id })}>
									{b.label}
								</button>
							))}
						</div>
						<span className="studio-muted">{BASES.find((b) => b.id === pkg.base)?.note}</span>
					</div>
					<div className="studio-option-row">
						<span className="studio-option-label">明暗</span>
						<div className="lang-tabs" role="radiogroup" aria-label="明暗">
							{SCHEMES.map((x) => (
								<button key={x.id} type="button" className="mini-tab" role="radio" aria-checked={(pkg.scheme ?? 'auto') === x.id} aria-selected={(pkg.scheme ?? 'auto') === x.id} onClick={() => setMeta({ scheme: x.id })}>
									{x.label}
								</button>
							))}
						</div>
					</div>
					<div className="studio-actions">
						<ImportButton />
						<button type="button" className="klp-btn" disabled={changed === 0} onClick={() => resetAll()}>
							還原全部修改（{changed}）
						</button>
					</div>
				</section>

				<section className="studio-card" aria-labelledby="tokens-title">
					<div className="studio-section-head">
						<h2 className="studio-h2" id="tokens-title">
							Token
						</h2>
						<input className="nav-search studio-token-search" type="search" aria-label="搜尋 token 或元件" placeholder="搜尋名稱或元件，例如 brand、button" value={query} onChange={(e) => setQuery(e.target.value)} />
					</div>
					<div className="lang-tabs studio-type-filter" role="radiogroup" aria-label="token 型別">
						{TYPES.map((t) => (
							<button key={t.id} type="button" className="mini-tab" role="radio" aria-checked={type === t.id} aria-selected={type === t.id} onClick={() => setType(t.id)}>
								{t.label}
							</button>
						))}
					</div>
					<ul className="studio-token-list" aria-label={`${list.length} 個 token`}>
						{list.map((t) => (
							<TokenRow key={t.name} token={t} base={pkg.base} value={pkg.tokens[t.name] ?? null} />
						))}
					</ul>
					{list.length === 0 && (
						<div className="studio-empty">
							<strong>沒有符合條件的 token</strong>
							<p>{type === 'changed' ? '還沒有修改任何值。' : '換個關鍵字，或切回「全部」。'}</p>
						</div>
					)}
				</section>
			</div>
			<aside className="studio-theme-aside ref-interactive-card" aria-label="即時樣本">
				<div className="pane-topbar">
					<strong>樣本舞台</strong>
					<span className="pub-eyebrow">{pkg.id}</span>
				</div>
				<Specimen compact />
			</aside>
		</div>
	);
}

function TokenRow({ token, base, value }: { token: TokenInfo; base: Base; value: string | null }) {
	const mode = useMode();
	const baseValue = baseTokenValue(token.name, base);
	const current = value ?? baseValue ?? '';
	const pair = splitLightDark(current) as [string, string] | null;
	const swatch = token.type === 'color';
	const commit = (next: string | null): Result => setToken(token.name, next);
	return (
		<li className="studio-token-row">
			<div className="studio-token-name">
				{swatch && <span className="studio-swatch" data-kp-style="studio" data-kp-mode={mode} style={{ background: `var(${token.name})` }} aria-hidden="true" />}
				{token.type === 'shadow' && <span className="studio-shadow" data-kp-style="studio" data-kp-mode={mode} style={{ boxShadow: `var(${token.name})` }} aria-hidden="true" />}
				<code>{token.name}</code>
				{value !== null && <span className="domain-pill">已修改</span>}
			</div>
			{pair ? (
				<div className="studio-token-pair">
					<ValueField
						label="淺色"
						placeholder={pair[0]}
						value={value === null ? null : pair[0]}
						onCommit={(v) => (v === null && value === null ? { ok: true } : commit(`light-dark(${v ?? splitLightDark(baseValue ?? '')?.[0] ?? pair[0]}, ${pair[1]})`))}
					/>
					<ValueField
						label="深色"
						placeholder={pair[1]}
						value={value === null ? null : pair[1]}
						onCommit={(v) => (v === null && value === null ? { ok: true } : commit(`light-dark(${pair[0]}, ${v ?? splitLightDark(baseValue ?? '')?.[1] ?? pair[1]})`))}
					/>
				</div>
			) : (
				<ValueField label="值" placeholder={baseValue ?? '（未設定，元件使用內建值）'} value={value} onCommit={commit} />
			)}
			{token.usedBy.length > 0 && <p className="studio-muted studio-token-used">用於 {token.usedBy.slice(0, 6).join('、')}{token.usedBy.length > 6 ? ` 等 ${token.usedBy.length} 個元件` : ''}</p>}
			{value !== null && pair && (
				<button type="button" className="studio-text-btn studio-token-reset" onClick={() => setToken(token.name, null)}>
					還原為基準
				</button>
			)}
		</li>
	);
}

function MetaField({ label, hint, value, onCommit }: { label: string; hint?: string; value: string; onCommit: (v: string) => Result }) {
	const [draft, setDraft] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const commit = () => {
		if (draft === null) return;
		const result = onCommit(draft.trim());
		if (result.ok) {
			setDraft(null);
			setError(null);
		} else setError('格式不符：' + (hint ?? '不可空白'));
	};
	return (
		<label className="studio-field">
			{label}
			<input className="studio-input" value={draft ?? value} aria-invalid={error ? true : undefined} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />
			{error ? <span className="studio-error">{error}</span> : hint ? <span className="studio-hint">{hint}</span> : null}
		</label>
	);
}

// 匯入設計包：選檔或貼上 JSON；不合法時列出原因，目前的主題不變
function ImportButton() {
	const [errors, setErrors] = useState<string[]>([]);
	const [text, setText] = useState('');
	const [open, setOpen] = useState(false);
	const run = (input: string) => {
		const result = importPackage(input);
		if (result.ok) {
			setErrors([]);
			setText('');
			setOpen(false);
		} else setErrors(result.errors);
	};
	return (
		<details className="studio-import" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
			<summary className="klp-btn">匯入設計包</summary>
			<div className="studio-import-body">
				<label className="studio-field">
					選擇檔案（.kallopis.json）
					<input className="studio-input" type="file" accept=".json,application/json" onChange={async (e) => e.target.files?.[0] && run(await e.target.files[0].text())} />
				</label>
				<label className="studio-field">
					或貼上 JSON
					<textarea className="studio-input" rows={5} value={text} onChange={(e) => setText(e.target.value)} />
				</label>
				<button type="button" className="klp-btn primary" disabled={!text.trim()} onClick={() => run(text)}>
					匯入
				</button>
				{errors.length > 0 && (
					<div className="studio-note studio-note-danger" role="alert">
						<div>
							<strong>沒有匯入：設計包有 {errors.length} 個問題</strong>
							<ul>
								{errors.slice(0, 8).map((e) => (
									<li key={e}>{e}</li>
								))}
							</ul>
						</div>
					</div>
				)}
			</div>
		</details>
	);
}
