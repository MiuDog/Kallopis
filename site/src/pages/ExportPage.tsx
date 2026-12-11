// 匯出頁：設計包、tokens.css、zip、離線 HTML 與列印。產生失敗時顯示錯誤，不下載不完整的檔案。
import { useState } from 'react';
import { catalogHtml, download, kitZip, packageJson, printCatalog, tokensCss } from '../export/bundle';
import { exportPackage, useStudio } from '../theme/store';

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function ExportPage() {
	const { state } = useStudio();
	const changed = Object.keys(state.overrides).length;
	const [id, setId] = useState(changed ? `${state.pkg.id}-custom` : state.pkg.id);
	const [name, setName] = useState(changed ? `${state.pkg.name}（自訂）` : state.pkg.name);
	const [busy, setBusy] = useState<string | null>(null);
	const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
	const idValid = ID_PATTERN.test(id);
	const nameValid = name.trim() !== '';

	const run = async (label: string, task: () => Promise<string | void>) => {
		setBusy(label);
		setMessage(null);
		try {
			const result = await task();
			setMessage({ tone: 'success', text: result ?? `已產生${label}。` });
		} catch (error) {
			setMessage({ tone: 'danger', text: `無法產生${label}：${(error as Error).message}` });
		} finally {
			setBusy(null);
		}
	};
	const pkg = () => exportPackage({ id, name: name.trim() });
	const disabled = !idValid || !nameValid || busy !== null;

	return (
		<div className="klp-stack klp-stack--loose studio-page">
			<p className="klp-text klp-text--lead">把目前的主題（{state.pkg.name}{changed ? `，已修改 ${changed} 項` : ''}）匯出成檔案。所有處理都在你的瀏覽器完成，不會上傳任何資料。</p>
			<section className="studio-section" aria-labelledby="meta-h">
				<h2 id="meta-h" className="klp-text klp-text--h3">設計包資訊</h2>
				<div className="klp-row studio-wrap-row studio-export-fields">
					<div className="klp-field">
						<label className="klp-field__label" htmlFor="ex-id">ID</label>
						<input id="ex-id" value={id} aria-invalid={idValid ? undefined : 'true'} aria-describedby="ex-id-hint" onChange={(e) => setId(e.target.value)} />
						<span id="ex-id-hint" className="klp-field__hint">小寫英數字，以連字號分隔；也是檔名。</span>
					</div>
					<div className="klp-field">
						<label className="klp-field__label" htmlFor="ex-name">名稱</label>
						<input id="ex-name" value={name} aria-invalid={nameValid ? undefined : 'true'} onChange={(e) => setName(e.target.value)} />
					</div>
				</div>
			</section>
			<section className="studio-section" aria-labelledby="files-h">
				<h2 id="files-h" className="klp-text klp-text--h3">檔案</h2>
				<div className="studio-export-grid">
					<div className="klp-card klp-surface klp-surface--component">
						<div className="klp-card__header"><h3 className="klp-text klp-text--h4">設計包</h3></div>
						<div className="klp-card__content">{id || '…'}.kallopis.json：可再匯入 Studio，或交給 AI 依此產生元件。</div>
						<div className="klp-card__footer"><button type="button" className="klp-button klp-button--primary klp-button--sm" disabled={disabled} onClick={() => run('設計包', async () => download(packageJson(pkg())))}>下載設計包</button></div>
					</div>
					<div className="klp-card klp-surface klp-surface--component">
						<div className="klp-card__header"><h3 className="klp-text klp-text--h4">tokens.css</h3></div>
						<div className="klp-card__content">目前主題的所有 CSS 變數，搭配 kit.css 使用。</div>
						<div className="klp-card__footer"><button type="button" className="klp-button klp-button--sm" disabled={disabled} onClick={() => run('tokens.css', async () => download({ filename: `${id}.tokens.css`, type: 'text/css', data: tokensCss(pkg()) }))}>下載 tokens.css</button></div>
					</div>
					<div className="klp-card klp-surface klp-surface--component">
						<div className="klp-card__header"><h3 className="klp-text klp-text--h4">Kit zip</h3></div>
						<div className="klp-card__content">設計包、tokens.css、所有元件 CSS 與規格、離線 catalog、給 AI 的說明與檢查器。</div>
						<div className="klp-card__footer"><button type="button" className="klp-button klp-button--sm" disabled={disabled} onClick={() => run('zip', async () => download(await kitZip(pkg())))}>{busy === 'zip' ? '產生中…' : '下載 zip'}</button></div>
					</div>
					<div className="klp-card klp-surface klp-surface--component">
						<div className="klp-card__header"><h3 className="klp-text klp-text--h4">離線 HTML</h3></div>
						<div className="klp-card__content">單一 HTML 檔，內含所有元件範例與目前主題，不需網路即可開啟。</div>
						<div className="klp-card__footer klp-row studio-wrap-row">
							<button type="button" className="klp-button klp-button--sm" disabled={disabled} onClick={() => run('離線 HTML', async () => download({ filename: `${id}-catalog.html`, type: 'text/html', data: await catalogHtml(pkg()) }))}>下載 HTML</button>
							<button type="button" className="klp-button klp-button--sm klp-button--ghost" disabled={disabled} onClick={() => run('列印', async () => { await printCatalog(pkg()); return '已開啟列印對話框；選擇「另存為 PDF」即可存成 PDF。'; })}>列印／存成 PDF</button>
						</div>
					</div>
				</div>
			</section>
			{message && (
				<div className={`klp-alert klp-alert--${message.tone}`} role={message.tone === 'danger' ? 'alert' : 'status'}>
					<span className="klp-text klp-text--body-strong">{message.tone === 'danger' ? '匯出失敗' : '完成'}</span>
					<div>{message.text}</div>
				</div>
			)}
		</div>
	);
}
