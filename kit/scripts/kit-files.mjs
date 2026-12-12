// 讀取 kit 的檔案：master-ui 發行檔（原樣搬入）、設計包 schema 與內建主題。只給 Node 端腳本使用。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBase, loadComponentProperties, readThemeValues } from '../lib/package.mjs';

export const KIT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const VENDOR = 'vendor/master-ui';

export function readKit(root = KIT_ROOT) {
	const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
	const json = (relative) => JSON.parse(read(relative));
	const contracts = json(`${VENDOR}/dist/contracts.json`).contracts;
	const themeJson = json(`${VENDOR}/dist/theme.json`);
	const context = {
		schema: json('schemas/design-package.v2.json'),
		base: loadBase(themeJson),
		components: loadComponentProperties(contracts),
		variants: { paper: readThemeValues(read(`${VENDOR}/dist/themes/paper.css`)) },
	};
	const themes = fs.readdirSync(path.join(root, 'themes')).filter((f) => f.endsWith('.kallopis.json')).sort()
		.map((file) => ({ file, data: json(`themes/${file}`) }));
	return {
		root,
		read,
		contracts,
		themeJson,
		context,
		themes,
		lock: json('vendor/master-ui.lock.json'),
		css: {
			moonstone: read(`${VENDOR}/dist/standalone.css`),
			paper: read(`${VENDOR}/dist/themes/paper.css`),
			base: read(`${VENDOR}/dist/base.css`),
		},
	};
}
