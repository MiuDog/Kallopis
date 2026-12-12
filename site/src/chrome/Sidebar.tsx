// 左側導覽：與首頁參考文件頁同一套樣式（搜尋框＋可摺疊的分類樹）。列出 master-ui 的全部元件，可依名稱或用途搜尋。
import { useMemo, useState } from 'react';
import { categories, contracts, masterUiVersion } from '../kit';
import { routeHref, type Route } from '../route';

const PAGES: { route: Route; label: string }[] = [
	{ route: { page: 'home' }, label: '總覽' },
	{ route: { page: 'theme' }, label: '主題編輯' },
	{ route: { page: 'export' }, label: '匯出' },
];

export function Sidebar({ route }: { route: Route }) {
	const [query, setQuery] = useState('');
	const q = query.trim().toLowerCase();
	const groups = useMemo(
		() =>
			categories
				.map((g) => ({ ...g, items: q ? g.items.filter((c) => `${c.name} ${c.title} ${c.description}`.toLowerCase().includes(q)) : g.items }))
				.filter((g) => g.items.length),
		[q],
	);
	return (
		<aside className="ref-navigator studio-navigator" aria-label="元件導覽">
			{/* Studio 自己的頁面 */}
			<nav className="lang-tabs studio-nav-pages" aria-label="Studio 頁面">
				{PAGES.map((p) => (
					<a key={p.label} className="mini-tab" href={routeHref(p.route)} aria-selected={route.page === p.route.page}>
						{p.label}
					</a>
				))}
			</nav>
			<div className="studio-nav-head">
				<strong>元件</strong>
				<span className="domain-pill">
					{contracts.length} · master-ui {masterUiVersion}
				</span>
			</div>
			<input className="nav-search" type="search" aria-label="搜尋元件" placeholder="搜尋元件，例如 dialog、表格" value={query} onChange={(e) => setQuery(e.target.value)} />
			<nav className="ref-nav-tree" aria-label="元件分類">
				{groups.map((g) => (
					<details className="ref-cat-details" key={g.id} open={q !== '' || g.items.some((c) => route.page === 'component' && route.id === c.name)}>
						<summary>
							<span>{g.label}</span>
							<span className="pub-eyebrow">{g.items.length}</span>
						</summary>
						<div className="ref-cat-items">
							{g.items.map((c) => (
								<a key={c.name} className="ref-comp-btn" href={routeHref({ page: 'component', id: c.name })} aria-current={route.page === 'component' && route.id === c.name ? 'page' : undefined}>
									{c.title}
								</a>
							))}
						</div>
					</details>
				))}
				{groups.length === 0 && <p className="studio-muted">沒有符合「{query}」的元件。</p>}
			</nav>
		</aside>
	);
}
