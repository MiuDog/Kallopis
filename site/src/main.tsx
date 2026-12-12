// Studio 入口：載入 master-ui 的 reset 與 Studio 版面 CSS，套用目前主題（基準 CSS 與設計包覆寫）後掛上 React。
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../kit/vendor/master-ui/dist/base.css';
import './studio.css';
import { apply } from './theme/store';
import { App } from './App';

apply();
createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
