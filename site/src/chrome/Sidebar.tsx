// 側欄：搜尋＋依分類列出元件。只輸出 Kit 的 class（text-field、file-explorer、empty-state）。
import { useMemo, useState } from 'react';
import { categories, components } from '../kit';
import { navigate, type Route } from '../route';

function matches(query: string, ...hay: string[]) {
	const q = query.trim().toLowerCase();
	return !q || hay.some((h) => h.toLowerCase().includes(q));
}

export function Sidebar({ route }: { route: Route }) {
	const [query, setQuery] = useState('');
	const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
	const filtered = useMemo(() => components.filter((c) => matches(query, c.title, c.name, c.id, c.purpose)), [query]);
	const activeId = route.page === 'component' ? route.id : null;
	return (
		<>
			<div className="studio-sidebar__search">
				<div className="klp-field klp-field--search">
					<label className="klp-field__label" htmlFor="studio-search">搜尋元件</label>
					<input id="studio-search" type="search" placeholder="搜尋元件、用途" value={query} onChange={(e) => setQuery(e.target.value)} />
				</div>
			</div>
			<nav aria-label="元件" className="klp-file-explorer klp-app-layout__pane">
				<div className="klp-file-explorer__section">
					<ul className="klp-file-explorer__list">
						<li><button type="button" className="klp-file-explorer__row klp-file-explorer__item" aria-pressed={route.page === 'foundations'} onClick={() => navigate({ page: 'foundations' })}>基礎與主題總覽</button></li>
						<li><button type="button" className="klp-file-explorer__row klp-file-explorer__item" aria-pressed={route.page === 'theme'} onClick={() => navigate({ page: 'theme' })}>編輯主題</button></li>
						<li><button type="button" className="klp-file-explorer__row klp-file-explorer__item" aria-pressed={route.page === 'export'} onClick={() => navigate({ page: 'export' })}>匯出</button></li>
					</ul>
				</div>
				{categories.map(({ id, label }) => {
					const items = filtered.filter((c) => c.category === id);
					if (!items.length) return null;
					const open = query.trim() !== '' || !collapsed[id];
					return (
						<div className="klp-file-explorer__section" key={id}>
							<button type="button" className="klp-file-explorer__row klp-file-explorer__folder" aria-expanded={open} onClick={() => setCollapsed((s) => ({ ...s, [id]: open }))}>
								{label} · {items.length}
							</button>
							<ul className="klp-file-explorer__list" hidden={!open}>
								{items.map((c) => (
									<li key={c.id}>
										<button type="button" className="klp-file-explorer__row klp-file-explorer__item" aria-pressed={activeId === c.id} onClick={() => navigate({ page: 'component', id: c.id })}>
											{c.title}
										</button>
									</li>
								))}
							</ul>
						</div>
					);
				})}
				{filtered.length === 0 && (
					<div className="klp-empty-state">
						<p className="klp-text klp-text--body-strong">找不到元件</p>
						<p className="klp-text klp-text--caption klp-text--muted">沒有符合「{query}」的元件。</p>
					</div>
				)}
			</nav>
		</>
	);
}
