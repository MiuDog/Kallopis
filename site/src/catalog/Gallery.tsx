// 右側舞台：第一個群組是這套風格自己的畫面預覽（ScreenPreview），之後依 master-ui 的 12 個群組列出全部 140 個元件，每個元件一張卡片，範例即時套用編輯中的風格。
// 卡片進入畫面附近才掛上範例（IntersectionObserver），避免一次掛 140 個行為腳本。
// 從設計頁的元件卡進來時（#/components/<name>）捲到該元件並標示。
import { useEffect, useRef, useState } from 'react';
import { categories, rootClass, scriptLabels, type Contract } from '../kit';
import { ScreenPreview, SCREEN_GROUP, useScreenId } from './ScreenPreview';
import { Stage } from './Stage';

const anchor = (id: string) => `group-${id}`;

export function Gallery() {
	const [focus, setFocus] = useState<string | null>(null);
	const screenId = useScreenId();

	useEffect(() => {
		const m = /^#\/components\/(.+)$/.exec(location.hash);
		if (!m) return;
		const name = decodeURIComponent(m[1]!);
		setFocus(name);
		history.replaceState(null, '', location.pathname + location.search);
		requestAnimationFrame(() => document.getElementById(`c-${name}`)?.scrollIntoView({ block: 'start' }));
	}, []);

	return (
		<>
			<nav className="studio-groups" aria-label="元件群組">
				{screenId && (
					<button type="button" className="mini-tab" onClick={() => document.getElementById(SCREEN_GROUP)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
						畫面預覽
					</button>
				)}
				{categories.map((g) => (
					<button key={g.id} type="button" className="mini-tab" onClick={() => document.getElementById(anchor(g.id))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
						{g.label} <span className="studio-count">{g.items.length}</span>
					</button>
				))}
			</nav>
			<ScreenPreview />
			{categories.map((g) => (
				<section key={g.id} id={anchor(g.id)} className="studio-group" aria-labelledby={`${anchor(g.id)}-title`}>
					<h2 className="studio-group-title" id={`${anchor(g.id)}-title`}>
						{g.label} <span className="studio-count">{g.items.length}</span>
					</h2>
					<div className="studio-grid">
						{g.items.map((c) => (
							<ComponentCard key={c.name} c={c} focused={focus === c.name} />
						))}
					</div>
				</section>
			))}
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
