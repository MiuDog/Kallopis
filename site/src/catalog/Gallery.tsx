// 右側舞台：上方是群組分頁（圖示，名稱放在 aria-label 與 title），一次只呈現目前分頁的群組。
// 第一個分頁是這套風格自己的畫面預覽（ScreenPreview），之後依 master-ui 的群組各一頁，每個元件一張卡片，範例即時套用編輯中的風格。
// 卡片進入畫面附近才掛上範例（IntersectionObserver），避免一次掛太多行為腳本。
// 從設計頁的元件卡進來時（#/components/<name>）切到該元件的群組，捲到該元件並標示。
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { categories, rootClass, scriptLabels, type Contract } from '../kit';
import { GroupIcon } from './GroupIcon';
import { ScreenPreview, SCREEN_GROUP, useScreenId } from './ScreenPreview';
import { Stage } from './Stage';

const SCREEN_TAB = { id: 'screen', label: '畫面預覽' };
const slug = (id: string) => id.replace(/\s+/g, '-');
const tabId = (id: string) => `tab-${slug(id)}`;
const panelId = (id: string) => (id === SCREEN_TAB.id ? SCREEN_GROUP : `group-${slug(id)}`);

// 網址帶 #/components/<name> 時要聚焦的元件
function initialFocus(): string | null {
	const m = /^#\/components\/(.+)$/.exec(location.hash);
	return m ? decodeURIComponent(m[1]!) : null;
}

export function Gallery() {
	const screenId = useScreenId();
	const [focus] = useState(initialFocus);
	const tabs = [...(screenId ? [SCREEN_TAB] : []), ...categories.map((g) => ({ id: g.id, label: g.label }))];
	const [active, setActive] = useState<string>(
		() => (focus && categories.find((g) => g.items.some((c) => c.name === focus))?.id) || (screenId ? SCREEN_TAB.id : (categories[0]?.id ?? '')),
	);
	// 匯入的設計包沒有畫面時，畫面預覽分頁會消失，改顯示第一個群組
	const current = tabs.some((t) => t.id === active) ? active : (tabs[0]?.id ?? '');
	const nav = useRef<HTMLElement>(null);

	useEffect(() => {
		if (!focus) return;
		history.replaceState(null, '', location.pathname + location.search);
		requestAnimationFrame(() => document.getElementById(`c-${focus}`)?.scrollIntoView({ block: 'start' }));
	}, [focus]);

	// 換分頁時，如果分頁列已經黏在頂端（往下捲過舞台開頭），回到新分頁的開頭
	const select = (id: string) => {
		setActive(id);
		const el = nav.current;
		if (!el) return;
		const stuck = parseFloat(getComputedStyle(el).top) || 0;
		if (el.getBoundingClientRect().top <= stuck + 1) requestAnimationFrame(() => document.getElementById(panelId(id))?.scrollIntoView({ block: 'start' }));
	};

	// 分頁列的鍵盤操作：左右鍵、Home、End 移動並切換
	const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
		const i = tabs.findIndex((t) => t.id === current);
		const next = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 } as Record<string, number>)[e.key];
		if (next === undefined) return;
		e.preventDefault();
		const t = tabs[(next + tabs.length) % tabs.length]!;
		select(t.id);
		document.getElementById(tabId(t.id))?.focus();
	};

	const group = categories.find((g) => g.id === current);

	return (
		<>
			<nav className="studio-groups" aria-label="元件群組" ref={nav}>
				<div className="studio-group-tabs" role="tablist" aria-label="元件群組" onKeyDown={onKeyDown}>
					{tabs.map((t) => (
						<button
							key={t.id}
							id={tabId(t.id)}
							type="button"
							role="tab"
							className="mini-tab studio-group-tab"
							aria-selected={current === t.id}
							aria-controls={panelId(t.id)}
							aria-label={t.label}
							title={t.label}
							tabIndex={current === t.id ? 0 : -1}
							onClick={() => select(t.id)}
						>
							<GroupIcon id={t.id} />
						</button>
					))}
				</div>
			</nav>
			{current === SCREEN_TAB.id ? (
				<section id={panelId(SCREEN_TAB.id)} className="studio-group" role="tabpanel" aria-labelledby={tabId(SCREEN_TAB.id)}>
					<ScreenPreview />
				</section>
			) : (
				group && (
					<section key={group.id} id={panelId(group.id)} className="studio-group" role="tabpanel" aria-labelledby={tabId(group.id)}>
						<h2 className="studio-group-title">{group.label}</h2>
						<div className="studio-grid">
							{group.items.map((c) => (
								<ComponentCard key={c.name} c={c} focused={focus === c.name} />
							))}
						</div>
					</section>
				)
			)}
		</>
	);
}

function ComponentCard({ c, focused }: { c: Contract; focused: boolean }) {
	const ref = useRef<HTMLElement>(null);
	const [shown, setShown] = useState(focused);
	useEffect(() => {
		const el = ref.current;
		if (!el || shown) return;
		const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setShown(true), { rootMargin: '600px 0px' });
		io.observe(el);
		return () => io.disconnect();
	}, [shown]);
	const wide = c.tier === 'layout' || c.category === 'layout' || c.category === 'data';
	return (
		<article ref={ref} id={`c-${c.name}`} className={`studio-comp${wide ? ' is-wide' : ''}${focused ? ' is-focused' : ''}`} aria-label={c.title}>
			<header className="studio-comp-head">
				<strong>{c.title}</strong>
				<code>.{rootClass(c)}</code>
				{c.script === 'required' && <span className="domain-pill studio-pill-warn">{scriptLabels[c.script]}</span>}
			</header>
			{shown ? <Stage html={c.example} label={`${c.title} 預覽`} /> : <div className="studio-stage-placeholder" aria-hidden="true" />}
		</article>
	);
}
