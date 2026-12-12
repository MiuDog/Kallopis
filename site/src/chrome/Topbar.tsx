// 頂列：與首頁同一套懸浮玻璃頂列與同樣的四個入口；Studio 就是「設計」，所以這裡「設計」為目前頁。
// Studio 自己的頁面（總覽、主題編輯、匯出）放在左側導覽上方的分頁。
import { useRef } from 'react';
import type { Route } from '../route';
import { toggleMode, useMode } from './mode';
import { ThemeBar } from './ThemeBar';

const NAV: { label: string; href: string; current?: (r: Route) => boolean; external?: boolean }[] = [
	{ label: '主頁', href: '../' },
	{ label: '設計', href: '#/', current: (r) => r.page !== 'export' },
	{ label: '使用', href: '#/export', current: (r) => r.page === 'export' },
	{ label: '社群', href: 'https://github.com/MiuDog/Kallopis', external: true },
];

export function Topbar({ route }: { route: Route }) {
	const mode = useMode();
	const toggle = useRef<HTMLButtonElement>(null);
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
								aria-current={n.current?.(route) ? 'page' : undefined}
								onClick={() => (n.external ? window.open(n.href, '_blank', 'noopener') : (location.href = n.href))}
							>
								<span>{n.label}</span>
							</button>
						))}
					</nav>
					<div className="topbar-actions">
						<ThemeBar />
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
