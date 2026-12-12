// 側欄：Studio 頁面與 master-ui 元件目錄，元件可依名稱或用途搜尋。全部使用 master-ui 的 nav、input class。
import { useMemo, useState } from 'react';
import { categories, masterUiVersion } from '../kit';
import { routeHref, type Route } from '../route';

type Props = { route: Route; onNavigate?: () => void };

const PAGES: { route: Route; label: string }[] = [
	{ route: { page: 'home' }, label: '總覽' },
	{ route: { page: 'theme' }, label: '主題編輯' },
	{ route: { page: 'export' }, label: '匯出' },
];

export function Sidebar({ route, onNavigate }: Props) {
	const [query, setQuery] = useState('');
	const q = query.trim().toLowerCase();
	const groups = useMemo(
		() =>
			categories
				.map((g) => ({ ...g, items: q ? g.items.filter((c) => `${c.name} ${c.title} ${c.description}`.toLowerCase().includes(q)) : g.items }))
				.filter((g) => g.items.length),
		[q],
	);
	const current = (r: Route) => (JSON.stringify(r) === JSON.stringify(route) ? 'page' : undefined);
	return (
		<div className="studio-sidebar">
			<a className="studio-brand" href="#/" onClick={onNavigate}>
				<span className="heading heading-sm">Kallopis Studio</span>
				<span className="studio-muted">master-ui {masterUiVersion}</span>
			</a>
			<nav className="nav" aria-label="Studio">
				{PAGES.map((p) => (
					<a key={p.label} className="nav-item" href={routeHref(p.route)} aria-current={current(p.route)} onClick={onNavigate}>
						{p.label}
					</a>
				))}
				{/* Studio 部署在公開站台的 studio/ 底下，上一層就是風格素材首頁 */}
				<a className="nav-item" href="../">回到 Kallopis 首頁</a>
			</nav>
			<label className="field studio-search">
				<span className="studio-visually-hidden">搜尋元件</span>
				<input className="input input-sm" type="search" placeholder="搜尋元件，例如 dialog、表格" value={query} onChange={(e) => setQuery(e.target.value)} />
			</label>
			<nav className="nav studio-component-nav" aria-label="元件">
				{groups.map((g) => (
					<details className="nav-group" key={g.id} open={q !== '' || g.items.some((c) => route.page === 'component' && route.id === c.name)}>
						<summary className="nav-item nav-toggle">
							{g.label}
							<span className="nav-end">{g.items.length}</span>
						</summary>
						<div className="nav-sub">
							{g.items.map((c) => {
								const r: Route = { page: 'component', id: c.name };
								return (
									<a key={c.name} className="nav-item" href={routeHref(r)} aria-current={current(r)} onClick={onNavigate}>
										{c.title}
									</a>
								);
							})}
						</div>
					</details>
				))}
				{groups.length === 0 && <p className="studio-muted">沒有符合「{query}」的元件。</p>}
			</nav>
		</div>
	);
}
