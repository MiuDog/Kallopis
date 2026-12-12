// 預覽舞台：把 master-ui 規格的範例標記原樣放進頁面，並掛上 master-ui 的參考行為腳本（attach），卸載時清除。
// 舞台是 Studio 裡唯一換膚的區域（data-kp-style="studio"），外框維持 Kallopis 設計。
// 舞台設 transform，讓範例中 position: fixed 的元素（抽屜、toast 區）留在舞台內，不蓋住 Studio。
import { useEffect, useRef } from 'react';
import { attach } from '../../../kit/vendor/master-ui/behaviors/index.js';
import { useMode } from '../chrome/mode';

type Props = { html: string; width?: number | null; label: string; className?: string };

export function Stage({ html, width = null, label, className = '' }: Props) {
	const ref = useRef<HTMLDivElement>(null);
	const mode = useMode();
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		el.innerHTML = html;
		let detach = () => {};
		try {
			detach = attach(el);
		} catch (error) {
			console.warn('master-ui 行為掛載失敗', error);
		}
		return () => detach();
	}, [html]);
	return (
		<div className={`studio-stage ${className}`} role="region" aria-label={label} data-kp-style="studio" data-kp-mode={mode} onClick={(e) => (e.target as HTMLElement).closest('a[href]') && e.preventDefault()}>
			<div className="studio-stage-inner" ref={ref} style={width ? { inlineSize: `${width}px` } : undefined} />
		</div>
	);
}
