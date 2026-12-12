// 建置設定：兩個頁面一起輸出。根目錄 index.html 是公開站台（舊版外框＋master-ui 預覽），studio/index.html 是 Style Studio。
// 相對 base 讓 GitHub Pages 子路徑與本機都能直接開啟；允許讀取上一層的 kit/。
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
	base: './',
	plugins: [react()],
	server: { fs: { allow: ['..'] } },
	build: {
		rollupOptions: {
			input: {
				home: resolve(__dirname, 'index.html'),
				studio: resolve(__dirname, 'studio/index.html'),
			},
		},
	},
	test: { environment: 'jsdom', include: ['test/**/*.test.ts'], css: { include: /.+/ } },
});
