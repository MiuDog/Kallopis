// 頂列：與首頁同一套懸浮玻璃頂列與同樣的四個入口；Studio 就是「設計」，所以「設計」為目前頁。
// 右側是設計包的匯入與匯出（風格檔案）；換範本回設計頁挑選，使用在網站的「使用」，與 Studio 解耦。
import { useRef } from 'react';
import { download, packageJson } from '../export/bundle';
import { importPackage, modifiedCount, resetAll, usePackage } from '../theme/store';
import { toggleMode, useMode } from './mode';

const NAV: { label: string; href: string; current?: boolean; external?: boolean }[] = [
	{ label: '主頁', href: '../' },
	{ label: '設計', href: '../#/design', current: true },
	{ label: '使用', href: '../#/styles/parchment' },
	{ label: '社群', href: 'https://github.com/MiuDog/Kallopis', external: true },
];

export function Topbar() {
	const mode = useMode();
	const pkg = usePackage();
	const changed = modifiedCount(pkg);
	const toggle = useRef<HTMLButtonElement>(null);
	const file = useRef<HTMLInputElement>(null);
	// 匯入不合法（含違反規則）時不改變目前風格，原因顯示在左側面板
	const run = async (f: File | undefined) => {
		if (f) importPackage(await f.text());
		if (file.current) file.current.value = '';
	};
	return (
		<div className="nav-shell">
			<header className="topbar">
				<div className="topbar-row">
					{/* Studio 部署在網站的 studio/ 底下，上一層就是首頁 */}
					<a className="brand" href="../" aria-label="回到 Kallopis 首頁">
						<span className="brand-mark" aria-hidden="true">
							<svg viewBox="0 0 32 32" fill="currentColor">
								<rect x="4" y="4" width="6.5" height="24" rx="1.5" />
								<path d="M12.5 13.5L22 4H28V6.2L19.2 15H12.5V13.5Z" />
								<path d="M12.5 17H19.2L28 25.8V28H22L12.5 18.5V17Z" />
							</svg>
						</span>
						Kallopis <span className="studio-brand-tag">Studio</span>
					</a>
					<nav className="topbar-nav" aria-label="Studio">
						{NAV.map((n) => (
							<button
								key={n.label}
								type="button"
								aria-current={n.current ? 'page' : undefined}
								onClick={() => (n.external ? window.open(n.href, '_blank', 'noopener') : (location.href = n.href))}
							>
								<span>{n.label}</span>
							</button>
						))}
					</nav>
					<div className="topbar-actions">
						<div className="studio-file-actions">
							{changed > 0 && (
								<button type="button" className="klp-btn studio-btn-sm" onClick={() => resetAll()}>
									還原 {changed} 項
								</button>
							)}
							<button type="button" className="klp-btn studio-btn-sm" onClick={() => file.current?.click()}>
								匯入
							</button>
							<button type="button" className="klp-btn studio-btn-sm" onClick={() => download(packageJson(pkg))}>
								匯出
							</button>
							<input ref={file} type="file" accept=".json,application/json" hidden aria-label="選擇設計包檔案" onChange={(e) => run(e.target.files?.[0])} />
						</div>
						<button
							ref={toggle}
							type="button"
							className="daynight-toggle"
							role="switch"
							aria-checked={mode === 'dark'}
							aria-label="切換日夜模式"
							onClick={() => toggle.current && toggleMode(toggle.current)}
						>
							<span className="daynight-scene" aria-hidden="true">
								<span className="dn-clouds" />
								<span className="dn-stars">
									<i />
									<i />
									<i />
								</span>
								<span className="dn-orb" />
							</span>
						</button>
					</div>
				</div>
			</header>
		</div>
	);
}
