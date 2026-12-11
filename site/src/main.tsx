// Studio 入口：載入 Kit 字型與元件 CSS，套用目前主題後掛上 React。
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../kit/fonts/fonts.css';
import '../../kit/dist/kit.css';
import './studio.css';
import { apply } from './theme/store';
import { App } from './App';

apply();
createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
