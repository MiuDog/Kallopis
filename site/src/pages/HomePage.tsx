// 總覽：開場即是套用目前主題的元件樣本板；接著是兩行就能用的接法，以及依用途分組的元件目錄。
import { Specimen } from '../catalog/Specimen';
import { categories, contracts, masterUiVersion, tokens } from '../kit';
import { routeHref } from '../route';
import { usePackage } from '../theme/store';

const USAGE = `<link rel="stylesheet" href="master-ui/dist/standalone.css">
<link rel="stylesheet" href="theme/my-theme.css">

<button type="button" class="btn btn-primary">儲存</button>`;

export function HomePage() {
	const pkg = usePackage();
	return (
		<div className="studio-home">
			<section className="studio-hero" aria-labelledby="home-title">
				<div className="studio-hero-copy">
					<h1 className="heading heading-display" id="home-title">
						調好主題，整套元件一起換。
					</h1>
					<p className="lead">
						Kallopis 收錄 master-ui 的 {contracts.length} 個原生 HTML/CSS 元件。在這裡改 {tokens.length} 個 token 或元件變數，右邊的樣本即時跟著變；完成後匯出設計包，或連同元件 CSS 打包帶走。
					</p>
					<div className="studio-actions">
						<a className="btn btn-primary" href={routeHref({ page: 'theme' })}>
							編輯「{pkg.name}」
						</a>
						<a className="btn" href={routeHref({ page: 'export' })}>
							匯出
						</a>
					</div>
				</div>
				<Specimen />
			</section>

			<section className="studio-section" aria-labelledby="usage-title">
				<h2 className="heading heading-lg" id="usage-title">
					在你的頁面使用
				</h2>
				<p>先載入 master-ui 的 CSS，再載入設計包匯出的主題 CSS；元件 class 照規格寫即可，不需要建置工具。需要互動的元件（下拉、分頁、樹狀等）另載 master-ui 的行為腳本。</p>
				<pre className="code-block" tabIndex={0}>
					<code>{USAGE}</code>
				</pre>
			</section>

			<section className="studio-section" aria-labelledby="index-title">
				<h2 className="heading heading-lg" id="index-title">
					元件目錄
				</h2>
				<div className="studio-index">
					{categories.map((g) => (
						<section key={g.id} className="studio-index-group" aria-label={g.label}>
							<h3 className="heading heading-sm">
								{g.label} <span className="studio-muted">{g.items.length}</span>
							</h3>
							<ul className="studio-index-list">
								{g.items.map((c) => (
									<li key={c.name}>
										<a className="link" href={routeHref({ page: 'component', id: c.name })}>
											{c.title}
										</a>
									</li>
								))}
							</ul>
						</section>
					))}
				</div>
				<p className="studio-muted">元件 CSS、規格與行為腳本原樣取自 @master/ui {masterUiVersion}（MIT 授權，Aoyue Design LLC）。</p>
			</section>
		</div>
	);
}
