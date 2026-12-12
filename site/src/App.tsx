// Studio 外框：與首頁相同的 Kallopis 設計（懸浮玻璃頂列＋參考文件式工作台：左側導覽、右側內容）。
// 只有內容裡的舞台套用編輯中的風格；外框不隨風格改變（Studio v2 規格 SV-09）。
import { useEffect, useRef } from 'react';
import { Sidebar } from './chrome/Sidebar';
import { Topbar } from './chrome/Topbar';
import { getContract } from './kit';
import { ComponentPage } from './pages/ComponentPage';
import { ExportPage } from './pages/ExportPage';
import { HomePage } from './pages/HomePage';
import { ThemePage } from './pages/ThemePage';
import { useRoute } from './route';

export function App() {
	const route = useRoute();
	const main = useRef<HTMLElement>(null);
	const key = JSON.stringify(route);

	// 換頁時回到頂端並把焦點移到主區，讓螢幕閱讀器知道內容換了
	useEffect(() => {
		window.scrollTo(0, 0);
		main.current?.focus({ preventScroll: true });
	}, [key]);

	let body;
	let title = 'Kallopis Studio';
	if (route.page === 'component') {
		const contract = getContract(route.id);
		title = contract ? `${contract.title} · Kallopis Studio` : '找不到元件 · Kallopis Studio';
		body = contract ? <ComponentPage key={contract.name} contract={contract} /> : <NotFound id={route.id} />;
	} else if (route.page === 'theme') {
		title = '主題編輯 · Kallopis Studio';
		body = <ThemePage />;
	} else if (route.page === 'export') {
		title = '匯出 · Kallopis Studio';
		body = <ExportPage />;
	} else body = <HomePage />;

	useEffect(() => {
		document.title = title;
	}, [title]);

	return (
		<>
			<a className="studio-skip" href="#main">
				跳到主要內容
			</a>
			<Topbar route={route} />
			<div className="ref-workbench studio-workbench">
				<Sidebar route={route} />
				<main className="ref-stage studio-main" id="main" tabIndex={-1} ref={main} key={key}>
					{body}
				</main>
			</div>
		</>
	);
}

function NotFound({ id }: { id: string }) {
	return (
		<header className="ref-stage-header">
			<div>
				<span className="pub-eyebrow">404</span>
				<h1>找不到「{id}」</h1>
				<p>master-ui 沒有這個元件，可能是名稱改了。從左側目錄選一個元件，或回到總覽。</p>
			</div>
			<a className="klp-btn" href="#/">
				回到總覽
			</a>
		</header>
	);
}
