// Studio 只做一件事：修改風格。左側是唯一的輸入區（風格面板），右側舞台依群組列出全部元件，即時套用編輯中的風格。
// 使用（下載元件、套到自己的頁面）在網站的「使用」，與 Studio 解耦：Studio 改的風格不影響使用能力。
// 外框維持 Kallopis 設計，只有舞台換膚（Studio v2 規格 SV-09）。
import { Gallery } from './catalog/Gallery';
import { StylePanel } from './chrome/StylePanel';
import { Topbar } from './chrome/Topbar';

export function App() {
	return (
		<>
			<a className="studio-skip" href="#main">
				跳到元件
			</a>
			<Topbar />
			<div className="ref-workbench studio-workbench">
				<StylePanel />
				<main className="ref-stage studio-main" id="main" tabIndex={-1}>
					<Gallery />
				</main>
			</div>
		</>
	);
}
