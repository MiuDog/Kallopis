// 改寫自 PactUI apps/catalog/src/ThemeEditor.tsx（Apache-2.0）：編輯 token 與元件參數、匯入設計包、逐項與全部重設。
import { useMemo, useRef, useState } from 'react';
import { cssVarName } from '../../../kit/lib/package.mjs';
import { tokens, type TokenInfo } from '../kit';
import { navigate } from '../route';
import { importPackage, resetAll, resetOverride, setOverride, useStudio, type ResolvedEntry } from '../theme/store';
import { colorPickerValue, formatValue, parseInput } from '../theme/values';

const GROUPS: [string, string][] = [
	['all', '全部'], ['changed', '已修改'], ['color', '色彩'], ['font', '字型與字級'], ['space', '間距'], ['size', '尺寸'], ['radius', '圓角'], ['border', '邊框'],
	['opacity', '不透明度'], ['shadow', '陰影'], ['duration', '時間'], ['easing', '曲線'], ['components', '元件參數'],
];

function TokenRow({ info, entry, overridden, overrideValue }: { info: TokenInfo; entry: ResolvedEntry; overridden: boolean; overrideValue: unknown }) {
	const shown = overridden ? formatValue(info.type, overrideValue) : entry.aliasOf ? `{${entry.aliasOf}}` : formatValue(info.type, entry.value);
	const [draft, setDraft] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const id = `tok-${info.path}`;
	const commit = (text: string) => {
		const parsed = parseInput(info.type, text);
		if (!parsed.ok) {
			setError(parsed.error);
			return;
		}
		const result = setOverride(info.path, parsed.value);
		if (result.ok) {
			setError(null);
			setDraft(null);
		} else {
			setError(result.errors.join('；'));
		}
	};
	const picker = info.type === 'color' ? colorPickerValue(formatValue('color', entry.resolved)) : null;
	return (
		<tr>
			<td>
				<div className="klp-stack studio-token-cell">
					<span className="studio-token-name">
						{info.type === 'color' && <span className="studio-swatch" style={{ background: `var(${entry.cssVar})` }} aria-hidden="true" />}
						<code className="klp-text klp-text--code">{cssVarName(info.path)}</code>
						{overridden && <span className="klp-badge klp-badge--info">已改</span>}
					</span>
					<span className="klp-text klp-text--caption klp-text--muted">{info.description}</span>
				</div>
			</td>
			<td>
				<div className="studio-token-editor">
					{picker && (
						<input
							type="color"
							className="studio-color-input"
							aria-label={`${info.path} 色彩選擇器`}
							value={picker}
							onChange={(e) => commit(e.target.value)}
						/>
					)}
					<div className="klp-field klp-field--search studio-token-field">
						<label className="klp-field__label" htmlFor={id}>{info.path} 的值</label>
						<input
							id={id}
							value={draft ?? shown}
							aria-invalid={error ? 'true' : undefined}
							aria-describedby={error ? `${id}-err` : undefined}
							onChange={(e) => setDraft(e.target.value)}
							onBlur={() => draft !== null && draft !== shown && commit(draft)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') commit((e.target as HTMLInputElement).value);
								if (e.key === 'Escape') {
									setDraft(null);
									setError(null);
								}
							}}
						/>
					</div>
					{overridden && <button type="button" className="klp-button klp-button--xs klp-button--ghost" onClick={() => { resetOverride(info.path); setDraft(null); setError(null); }}>重設</button>}
				</div>
				{error && <p id={`${id}-err`} className="klp-text klp-text--caption studio-error">{error}（仍套用上一個合法值）</p>}
			</td>
		</tr>
	);
}

export function ThemePage() {
	const { state, resolved } = useStudio();
	const [group, setGroup] = useState('all');
	const [query, setQuery] = useState('');
	const [importErrors, setImportErrors] = useState<string[] | null>(null);
	const [imported, setImported] = useState<string | null>(null);
	const [paste, setPaste] = useState('');
	const fileInput = useRef<HTMLInputElement>(null);
	const changed = Object.keys(state.overrides);

	const rows = useMemo(() => tokens.filter((t) => {
		if (group === 'changed' && !(t.path in state.overrides)) return false;
		if (group !== 'all' && group !== 'changed' && t.path.split('.')[0] !== group) return false;
		const q = query.trim().toLowerCase();
		return !q || t.path.toLowerCase().includes(q) || cssVarName(t.path).includes(q) || t.description.toLowerCase().includes(q) || t.usedBy.some((u) => u.includes(q));
	}), [group, query, state.overrides]);

	const runImport = (text: string, source: string) => {
		const result = importPackage(text);
		if (result.ok) {
			setImportErrors(null);
			setImported(source);
			setPaste('');
		} else {
			setImported(null);
			setImportErrors(result.errors);
		}
	};

	return (
		<div className="klp-stack klp-stack--loose studio-page">
			<section className="studio-section" aria-labelledby="cur-h">
				<h2 id="cur-h" className="klp-text klp-text--h3">目前設計包</h2>
				<div className="klp-card klp-surface klp-surface--component">
					<div className="klp-card__header">
						<p className="klp-text klp-text--body-strong">{state.pkg.name} <span className="klp-text klp-text--caption klp-text--muted">{state.pkg.id} · 以{state.pkg.base === 'dark' ? '深色' : '淺色'}為基準</span></p>
					</div>
					<div className="klp-card__content">
						<p className="klp-text klp-text--body">{state.pkg.description || '沒有說明。'}</p>
						<p className="klp-text klp-text--caption klp-text--muted">已修改 {changed.length} 項。編輯結果自動保存在這個瀏覽器；切換內建主題時保留修改。</p>
					</div>
					<div className="klp-card__footer klp-row studio-wrap-row">
						<button type="button" className="klp-button klp-button--sm" disabled={!changed.length} onClick={() => resetAll()}>全部重設</button>
						<button type="button" className="klp-button klp-button--sm klp-button--primary" onClick={() => navigate({ page: 'export' })}>匯出</button>
					</div>
				</div>
			</section>

			<section className="studio-section" aria-labelledby="imp-h">
				<h2 id="imp-h" className="klp-text klp-text--h3">匯入設計包</h2>
				<p className="klp-text klp-text--caption klp-text--muted">只接受 Kallopis 設計包（format "kallopis.design-package"，version 1）。匯入會取代目前的設計包與所有修改；檔案不合法時不會改變任何東西。</p>
				<div className="klp-row studio-wrap-row">
					<input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={async (e) => {
						const file = e.target.files?.[0];
						if (file) runImport(await file.text(), file.name);
						e.target.value = '';
					}} />
					<button type="button" className="klp-button" onClick={() => fileInput.current?.click()}>選擇檔案</button>
				</div>
				<div className="klp-field klp-text-area">
					<label className="klp-field__label" htmlFor="imp-paste">或貼上 JSON</label>
					<textarea id="imp-paste" rows={4} value={paste} onChange={(e) => setPaste(e.target.value)} />
				</div>
				<div><button type="button" className="klp-button klp-button--sm" disabled={!paste.trim()} onClick={() => runImport(paste, '貼上的內容')}>匯入貼上的內容</button></div>
				{imported && <div className="klp-alert klp-alert--success" role="status"><span className="klp-text klp-text--body-strong">已匯入</span><div>{imported} → {state.pkg.name}</div></div>}
				{importErrors && (
					<div className="klp-alert klp-alert--danger" role="alert">
						<span className="klp-text klp-text--body-strong">無法匯入，目前主題沒有改變</span>
						<ul className="studio-list">{importErrors.slice(0, 12).map((e) => <li key={e}>{e}</li>)}</ul>
						{importErrors.length > 12 && <div>另有 {importErrors.length - 12} 個問題。</div>}
					</div>
				)}
			</section>

			<section className="studio-section" aria-labelledby="tok-h">
				<h2 id="tok-h" className="klp-text klp-text--h3">Token 與元件參數</h2>
				<p className="klp-text klp-text--caption klp-text--muted">輸入值後按 Enter 或離開欄位即套用；也可輸入 {'{color.brand}'} 這類別名。不合法的值會標示錯誤，畫面繼續使用上一個合法值。</p>
				<div className="klp-row studio-wrap-row studio-token-filters">
					<div className="klp-field klp-select">
						<label className="klp-field__label" htmlFor="tok-group">分類</label>
						<select id="tok-group" value={group} onChange={(e) => setGroup(e.target.value)}>
							{GROUPS.map(([id, label]) => <option key={id} value={id}>{label}{id === 'changed' ? `（${changed.length}）` : ''}</option>)}
						</select>
					</div>
					<div className="klp-field">
						<label className="klp-field__label" htmlFor="tok-q">搜尋</label>
						<input id="tok-q" type="search" placeholder="名稱、說明或元件" value={query} onChange={(e) => setQuery(e.target.value)} />
					</div>
				</div>
				<div className="klp-table-scroll">
					<table className="klp-table">
						<caption>共 {rows.length} 項</caption>
						<thead><tr><th scope="col">Token</th><th scope="col">值</th></tr></thead>
						<tbody>
							{rows.map((t) => (
								<TokenRow key={`${state.pkg.id}:${t.path}`} info={t} entry={resolved.get(t.path)!} overridden={t.path in state.overrides} overrideValue={state.overrides[t.path]} />
							))}
						</tbody>
					</table>
				</div>
			</section>
		</div>
	);
}
