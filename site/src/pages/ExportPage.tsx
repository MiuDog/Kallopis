// 匯出：依用途列出四種成品，每列說明拿到什麼、怎麼用。下載失敗時在該列顯示原因。
import { useState } from 'react';
import { catalogHtml, download, kitZip, packageJson, printCatalog, tokensCss } from '../export/bundle';
import { modifiedCount, usePackage } from '../theme/store';

type Item = { id: string; title: string; detail: string; action: string; run: () => Promise<void> | void };

export function ExportPage() {
	const pkg = usePackage();
	const [busy, setBusy] = useState<string | null>(null);
	const [status, setStatus] = useState<Record<string, string>>({});
	const items: Item[] = [
		{
			id: 'zip',
			title: '元件包（zip）',
			detail: `master-ui 的 CSS、規格與行為腳本，加上「${pkg.name}」的主題 CSS、設計包與離線目錄。解壓後開 index.html 就能看到效果。`,
			action: '下載元件包',
			run: async () => download(await kitZip(pkg)),
		},
		{
			id: 'css',
			title: '主題 CSS',
			detail: '只有這個設計包的覆寫，放在 master-ui 的 CSS 之後載入。已經裝了 master-ui 的專案只需要這個檔。',
			action: '下載主題 CSS',
			run: () => download({ filename: `${pkg.id}.css`, type: 'text/css', data: tokensCss(pkg) }),
		},
		{
			id: 'json',
			title: '設計包',
			detail: '可再匯入 Studio 繼續編輯，也可交給其他人或 AI 依此產生畫面。',
			action: '下載設計包',
			run: () => download(packageJson(pkg)),
		},
		{
			id: 'catalog',
			title: '離線目錄',
			detail: '單一 HTML 檔，含所有元件的預覽、標記與規格，不需網路即可開啟。',
			action: '下載離線目錄',
			run: async () => download({ filename: `${pkg.id}-catalog.html`, type: 'text/html', data: await catalogHtml(pkg) }),
		},
		{
			id: 'print',
			title: '列印或存成 PDF',
			detail: '以離線目錄排版，交給瀏覽器的列印對話框。',
			action: '列印',
			run: () => printCatalog(pkg),
		},
	];
	const run = async (item: Item) => {
		setBusy(item.id);
		try {
			await item.run();
			setStatus((s) => ({ ...s, [item.id]: '' }));
		} catch (error) {
			setStatus((s) => ({ ...s, [item.id]: (error as Error).message }));
		} finally {
			setBusy(null);
		}
	};
	return (
		<div className="studio-export">
			<header className="studio-component-head">
				<h1 className="heading heading-xl">匯出「{pkg.name}」</h1>
				<p className="lead">
					基準為 {pkg.base === 'paper' ? 'Paper' : 'Moonstone'}，修改了 {modifiedCount(pkg)} 個值。
				</p>
			</header>
			<ul className="list">
				{items.map((item) => (
					<li className="list-row studio-export-row" key={item.id}>
						<div className="list-body">
							<p className="list-title">{item.title}</p>
							<p className="list-description">{item.detail}</p>
							{status[item.id] && (
								<p className="field-error" role="alert">
									{status[item.id]}
								</p>
							)}
						</div>
						<button type="button" className={`btn btn-sm list-end${item.id === 'zip' ? ' btn-primary' : ''}`} aria-busy={busy === item.id || undefined} disabled={busy !== null} onClick={() => run(item)}>
							{busy === item.id ? '準備中…' : item.action}
						</button>
					</li>
				))}
			</ul>
		</div>
	);
}
