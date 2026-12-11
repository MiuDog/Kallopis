// 改寫自 PactUI apps/catalog/src/App.tsx（Apache-2.0）：外框改用 Kit 的 app-layout、file-explorer、breadcrumb、tabs、select。
import { useEffect, useState } from 'react';
import { Sidebar } from './chrome/Sidebar';
import { MetaPanel } from './catalog/MetaPanel';
import { VIEWPORTS, type Viewport } from './catalog/ViewportFrame';
import { categories, getComponent, themes } from './kit';
import { ComponentPage } from './pages/ComponentPage';
import { ExportPage } from './pages/ExportPage';
import { FoundationsPage } from './pages/FoundationsPage';
import { ThemePage } from './pages/ThemePage';
import { navigate, useRoute } from './route';
import { selectTheme, useStudio } from './theme/store';

// 寬螢幕才把說明放在右側；窄螢幕放在內容下方
function useWide(query = '(min-width: 1200px)') {
	const [wide, setWide] = useState(() => window.matchMedia(query).matches);
	useEffect(() => {
		const mql = window.matchMedia(query);
		const onChange = () => setWide(mql.matches);
		mql.addEventListener('change', onChange);
		return () => mql.removeEventListener('change', onChange);
	}, [query]);
	return wide;
}

export function App() {
	const route = useRoute();
	const { state } = useStudio();
	const [viewport, setViewport] = useState<Viewport>('auto');
	const wide = useWide();
	const contract = route.page === 'component' ? getComponent(route.id) : undefined;
	const overrideCount = Object.keys(state.overrides).length;

	let title = '基礎與主題總覽';
	let crumbs = ['Kallopis Studio'];
	let body;
	let meta = null;
	if (route.page === 'component') {
		if (contract) {
			title = contract.title;
			crumbs = ['元件', categories.find((c) => c.id === contract.category)?.label ?? contract.category];
			body = <ComponentPage contract={contract} viewport={viewport} />;
			meta = <MetaPanel contract={contract} />;
		} else {
			title = '找不到元件';
			body = (
				<div className="klp-empty-state">
					<h2 className="klp-text klp-text--h3">沒有「{route.id}」這個元件</h2>
					<button type="button" className="klp-button klp-button--primary" onClick={() => navigate({ page: 'foundations' })}>回到總覽</button>
				</div>
			);
		}
	} else if (route.page === 'theme') {
		title = '編輯主題';
		body = <ThemePage />;
	} else if (route.page === 'export') {
		title = '匯出';
		body = <ExportPage />;
	} else {
		body = <FoundationsPage />;
	}

	useEffect(() => {
		document.title = `${title} · Kallopis Studio`;
	}, [title]);
	// 換頁時舞台捲回頂端
	useEffect(() => {
		document.querySelector('.studio-stage-body')?.scrollTo({ top: 0 });
	}, [route.page, contract?.id]);

	return (
		<div className="klp-app-layout studio-shell">
			<div className="klp-app-layout__row">
				<aside className="klp-app-layout__sidebar studio-sidebar" aria-label="導覽">
					<div className="studio-brand">
						<span className="klp-avatar" aria-hidden="true">K</span>
						<div>
							<p className="klp-text klp-text--body-strong">Kallopis Studio</p>
							<p className="klp-text klp-text--caption klp-text--muted">HTML/CSS 風格元件庫</p>
						</div>
					</div>
					<Sidebar route={route} />
				</aside>
				<main className="klp-app-layout__stage studio-stage">
					<header className="klp-app-layout__header studio-header">
						<div className="klp-stack studio-header__title">
							<nav aria-label="目前位置">
								<ol className="klp-breadcrumb">
									{crumbs.map((c) => <li key={c}><span className="klp-text klp-text--caption klp-text--muted">{c}</span></li>)}
								</ol>
							</nav>
							<h1 className="klp-text klp-text--h2">
								{title}
								{contract && <span className="klp-text klp-text--label klp-text--muted"> {contract.name}</span>}
							</h1>
						</div>
						<div className="klp-row studio-header__actions">
							{route.page === 'component' && contract && (
								<div role="tablist" aria-label="預覽寬度" className="klp-tabs__list">
									{VIEWPORTS.map((v) => (
										<button key={v.value} type="button" role="tab" className="klp-button klp-button--ghost klp-button--sm klp-tabs__tab" aria-selected={viewport === v.value} tabIndex={viewport === v.value ? 0 : -1} onClick={() => setViewport(v.value)}>
											{v.label}
										</button>
									))}
								</div>
							)}
							<div className="klp-field klp-select studio-theme-select">
								<label className="klp-field__label" htmlFor="studio-theme">主題</label>
								<select id="studio-theme" value={themes.some((t) => t.id === state.pkg.id) ? state.pkg.id : ''} onChange={(e) => selectTheme(e.target.value)}>
									{!themes.some((t) => t.id === state.pkg.id) && <option value="">{state.pkg.name}（匯入）</option>}
									{themes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
								</select>
							</div>
							{overrideCount > 0 && (
								<button type="button" className="klp-badge klp-badge--info studio-badge-button" onClick={() => navigate({ page: 'theme' })}>已修改 {overrideCount} 項</button>
							)}
						</div>
					</header>
					<div className="studio-stage-body klp-app-layout__pane">
						{body}
						{meta && !wide && (
							<section className="studio-section studio-inline-meta" aria-label="元件說明">
								<h2 className="klp-text klp-text--h3">說明</h2>
								{meta}
							</section>
						)}
					</div>
				</main>
				{meta && wide && (
					<aside className="klp-app-layout__sidebar studio-inspector" aria-label="元件說明">
						<div className="klp-app-layout__pane studio-inspector__body">{meta}</div>
					</aside>
				)}
			</div>
		</div>
	);
}
