// 畫面預覽：Studio 舞台的第一個群組。原本在網站風格頁的「畫面預覽」（工作區畫面＋常用元件列），
// 原樣搬進來並即時套用編輯中的風格；可切換桌面、平板、手機三種寬度，版面跟著畫面寬度改變。
// 畫面比舞台寬時整體等比縮小，完整呈現不裁切。
import { useEffect, useMemo, useRef, useState } from 'react';
import { screenHtml } from '../../shared/screen-preview.js';
import { usePackage } from '../theme/store';
import { Stage } from './Stage';

export const SCREEN_GROUP = 'group-screen';
const DEVICES = [
	{ id: 'desktop', label: '桌面', width: 1280 },
	{ id: 'tablet', label: '平板', width: 820 },
	{ id: 'mobile', label: '手機', width: 390 },
] as const;
type Device = (typeof DEVICES)[number]['id'];

export function ScreenPreview() {
	const pkg = usePackage();
	const [device, setDevice] = useState<Device>('desktop');
	const box = useRef<HTMLDivElement>(null);
	const [avail, setAvail] = useState(0);
	useEffect(() => {
		const el = box.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => setAvail(entry!.contentRect.width));
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	const current = DEVICES.find((d) => d.id === device)!;
	const scale = avail ? Math.min(1, avail / current.width) : 1;
	const html = useMemo(() => screenHtml(pkg.id, 'zh-Hant'), [pkg.id]);

	return (
		<section id={SCREEN_GROUP} className="studio-group" aria-labelledby={`${SCREEN_GROUP}-title`}>
			<div className="studio-group-head">
				<h2 className="studio-group-title" id={`${SCREEN_GROUP}-title`}>
					畫面預覽
				</h2>
				<div className="studio-devices" role="group" aria-label="裝置">
					{DEVICES.map((d) => (
						<button key={d.id} type="button" className="mini-tab" aria-pressed={device === d.id} onClick={() => setDevice(d.id)}>
							{d.label}
						</button>
					))}
				</div>
			</div>
			<div className="studio-screen" ref={box}>
				<div className="studio-screen-frame" style={{ inlineSize: `${current.width}px`, zoom: scale }}>
					<Stage html={html} label={`畫面預覽（${current.label}）`} className="studio-screen-stage" />
				</div>
			</div>
		</section>
	);
}
