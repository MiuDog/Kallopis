// Studio 入口：外框沿用首頁的 Kallopis 樣式（layers、暖紙色票、公開站台 CSS），
// master-ui 的元件 CSS 供舞台使用；套用目前主題（只作用在舞台）後掛上 React。
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../home/layers.css';
import '../../kit/vendor/master-ui/dist/standalone.css';
import '../home/kallopis-v1.css';
import '../home/public-site.css';
import '../shared/dropdown.css';
import './studio.css';
import { setMode } from './chrome/mode';
import { apply } from './theme/store';
import { App } from './App';

setMode('light');
apply();
createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
