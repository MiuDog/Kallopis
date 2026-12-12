// Studio 外框：master-ui 的 shell 版面（側欄＋主區），窄螢幕時側欄改放進 dialog-drawer。外框本身就是 master-ui 的示範。
import { useEffect, useRef } from 'react';
import { Sidebar } from './chrome/Sidebar';
import { ThemeBar } from './chrome/ThemeBar';
import { getContract } from './kit';
import { ComponentPage } from './pages/ComponentPage';
import { ExportPage } from './pages/ExportPage';
import { HomePage } from './pages/HomePage';
import { ThemePage } from './pages/ThemePage';
import { useRoute } from './route';

export function App() {
	const route = useRoute();
	const drawer = useRef<HTMLDialogElement>(null);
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
		<div className="shell studio-shell">
			<a className="skip" href="#main">
				跳到主要內容
			</a>
			<div className="shell-sidebar">
				<Sidebar route={route} />
			</div>
			<main className="shell-main studio-main" id="main" tabIndex={-1} ref={main}>
				<header className="studio-topbar">
					<button type="button" className="btn btn-quiet btn-sm shell-toggle" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
						選單
					</button>
					<ThemeBar />
				</header>
				<div className="studio-page" key={key}>
					{body}
				</div>
			</main>
			<dialog className="dialog dialog-drawer dialog-drawer-start" ref={drawer} aria-label="導覽" onClick={(e) => e.target === drawer.current && drawer.current?.close()}>
				<div className="dialog-body">
					<Sidebar route={route} onNavigate={() => drawer.current?.close()} />
				</div>
			</dialog>
		</div>
	);
}

function NotFound({ id }: { id: string }) {
	return (
		<div className="empty">
			<h1 className="empty-title">找不到「{id}」</h1>
			<p className="empty-description">master-ui 沒有這個元件，可能是名稱改了。從左側目錄選一個元件，或回到總覽。</p>
			<div className="empty-actions">
				<a className="btn" href="#/">
					回到總覽
				</a>
			</div>
		</div>
	);
}
