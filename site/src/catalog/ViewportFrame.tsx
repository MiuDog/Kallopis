// 改寫自 PactUI apps/catalog/src/ViewportFrame.tsx（Apache-2.0）：固定 CSS 寬度的預覽框，比可用空間寬時等比縮小。
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export const VIEWPORTS = [
	{ value: 'auto', label: '自動' },
	{ value: '1440', label: '1440' },
	{ value: '1024', label: '1024' },
	{ value: '768', label: '768' },
	{ value: '375', label: '375' },
] as const;
export type Viewport = (typeof VIEWPORTS)[number]['value'];

export function ViewportFrame({ viewport, children, label }: { viewport: Viewport; children: ReactNode; label: string }) {
	const outer = useRef<HTMLDivElement>(null);
	const inner = useRef<HTMLDivElement>(null);
	const [avail, setAvail] = useState(0);
	const [height, setHeight] = useState(0);
	useLayoutEffect(() => {
		const el = outer.current;
		const content = inner.current;
		if (!el || !content) return;
		const ro = new ResizeObserver(() => {
			setAvail(el.getBoundingClientRect().width);
			setHeight(content.offsetHeight);
		});
		ro.observe(el);
		ro.observe(content);
		return () => ro.disconnect();
	}, []);
	const width = viewport === 'auto' ? null : Number(viewport);
	const scale = width && avail && width > avail ? avail / width : 1;
	return (
		<div ref={outer} className="studio-frame-outer" style={scale < 1 ? { height: height * scale } : undefined}>
			<div
				ref={inner}
				className="studio-frame"
				role="group"
				aria-label={width ? `${label}（${width}px 寬）` : label}
				style={{ width: width ? `${width}px` : '100%', transform: scale < 1 ? `scale(${scale})` : undefined }}
			>
				{children}
			</div>
			{scale < 1 && <span className="klp-badge studio-frame-scale" aria-hidden="true">{Math.round(scale * 100)}%</span>}
		</div>
	);
}
