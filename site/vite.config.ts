// Studio 建置設定：相對 base 讓 GitHub Pages 子路徑與本機都能直接開啟；允許讀取上一層的 kit/。
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
	base: './',
	plugins: [react()],
	server: { fs: { allow: ['..'] } },
	test: { environment: 'jsdom', include: ['test/**/*.test.ts'], css: { include: /.+/ } },
});
