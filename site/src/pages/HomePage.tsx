// 總覽：標題卡、套用目前風格的元件樣本（舞台）與接法說明。元件從左側導覽進入。外框是 Kallopis 設計，只有樣本換膚。
import { Specimen } from '../catalog/Specimen';
import { contracts, tokens } from '../kit';
import { routeHref } from '../route';
import { usePackage } from '../theme/store';

const USAGE = `<link rel="stylesheet" href="master-ui/dist/standalone.css">
<link rel="stylesheet" href="theme/my-theme.css">

<button type="button" class="btn btn-primary">儲存</button>`;

export function HomePage() {
	const pkg = usePackage();
	return (
		<>
			<header className="ref-stage-header">
				<div>
					<span className="pub-eyebrow">KALLOPIS STUDIO</span>
					<h1>調好風格，整套元件一起換</h1>
					<p>
						收錄 master-ui 的 {contracts.length} 個原生 HTML/CSS 元件。改 {tokens.length} 個 token 或元件變數，下方舞台即時跟著變；完成後匯出設計包，或連同元件 CSS 打包帶走。
					</p>
				</div>
				<div className="studio-actions">
					<a className="klp-btn primary" href={routeHref({ page: 'theme' })}>
						編輯「{pkg.name}」
					</a>
					<a className="klp-btn" href={routeHref({ page: 'export' })}>
						匯出
					</a>
				</div>
			</header>

			<section className="ref-interactive-card" aria-labelledby="specimen-title">
				<div className="pane-topbar">
					<strong id="specimen-title">元件樣本</strong>
					<span className="pub-eyebrow">{pkg.id}</span>
				</div>
				<Specimen />
			</section>

			<section className="studio-card" aria-labelledby="usage-title">
				<h2 className="studio-h2" id="usage-title">
					在你的頁面使用
				</h2>
				<p className="studio-text">先載入 master-ui 的 CSS，再載入設計包匯出的主題 CSS；元件 class 照規格寫即可，不需要建置工具。需要互動的元件（下拉、分頁、樹狀等）另載 master-ui 的行為腳本。</p>
				<div className="ref-code-card">
					<pre tabIndex={0}>
						<code>{USAGE}</code>
					</pre>
				</div>
			</section>
		</>
	);
}
