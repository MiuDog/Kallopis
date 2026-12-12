// 畫面預覽：Studio 舞台的第一個群組。每套風格有自己的大型畫面（shared/screens，例如金融終端是交易畫面），
// 即時套用編輯中的風格；可切換桌面、平板、手機三種寬度，版面跟著畫面寬度改變。畫面比舞台寬時整體等比縮小，完整呈現不裁切。
// 改了設計包識別碼時沿用原本範本的畫面；匯入的設計包沒有對應畫面時不顯示這個群組，不借用其他風格的畫面。
import { useEffect, useMemo, useRef, useState } from 'react';
import { hasScreen, screenHtml } from '../../shared/screens/index.js';
import { usePackage } from '../theme/store';
import { Stage } from './Stage';

export const SCREEN_GROUP = 'group-screen';
const DEVICES = [
	{ id: 'desktop', label: '桌面', width: 1280 },
	{ id: 'tablet', label: '平板', width: 820 },
	{ id: 'mobile', label: '手機', width: 390 },
] as const;
type Device = (typeof DEVICES)[number]['id'];

// 目前設計包對應的畫面：識別碼本身有畫面就用它，否則沿用這次編輯最後一個有畫面的風格
let lastScreen: string | null = null;
export function useScreenId(): string | null {
	const pkg = usePackage();
	if (hasScreen(pkg.id)) lastScreen = pkg.id;
	return hasScreen(pkg.id) ? pkg.id : lastScreen;
}

export function ScreenPreview() {
	const screenId = useScreenId();
	const [device, setDevice] = useState<Device>('desktop');
	const box = useRef<HTMLDivElement>(null);
	const [avail, setAvail] = useState(0);
	useEffect(() => {
		const el = box.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => setAvail(entry!.contentRect.width));
		ro.observe(el);
		return () => ro.disconnect();
	}, [screenId]);
	const current = DEVICES.find((d) => d.id === device)!;
	const scale = avail ? Math.min(1, avail / current.width) : 1;
	const html = useMemo(() => (screenId ? screenHtml(screenId, 'zh-Hant', 'studio') : ''), [screenId]);
	if (!screenId) return null;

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
