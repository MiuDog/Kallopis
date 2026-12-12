// 單值輸入：Enter 或離開時提交；不合法（含違反規則）時顯示原因並保留草稿，套用中的值維持上一個合法值。
import { useState } from 'react';

type Props = { label: string; hint?: string; placeholder: string; value: string | null; onCommit: (value: string | null) => { ok: true } | { ok: false; errors: string[] } };

export function ValueField({ label, hint, placeholder, value, onCommit }: Props) {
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
		<label className="studio-field studio-value-field">
			<span className="studio-field-label">
				<code>{label}</code>
				{value !== null && (
					<button type="button" className="studio-text-btn" onClick={(e) => (e.preventDefault(), setDraft(null), setError(null), onCommit(null))}>
						還原
					</button>
				)}
			</span>
			<input className="studio-input" value={shown} placeholder={placeholder} aria-invalid={error ? true : undefined} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />
			{error ? <span className="studio-error">{error}</span> : hint ? <span className="studio-hint">{hint}</span> : null}
		</label>
	);
}
