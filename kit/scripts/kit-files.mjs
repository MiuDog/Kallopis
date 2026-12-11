// 讀取 kit 的檔案：基準 token、schema、內建主題與所有元件。只給 Node 端腳本使用。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBase } from '../lib/package.mjs';

export const KIT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function readJson(relative) {
	return JSON.parse(fs.readFileSync(path.join(KIT_ROOT, relative), 'utf8'));
}

export function readKit(root = KIT_ROOT) {
	const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
	const baseTree = JSON.parse(read('tokens/base.tokens.json'));
	const base = loadBase(baseTree);
	const packageSchema = JSON.parse(read('schemas/design-package.v1.json'));
	const contractSchema = JSON.parse(read('schemas/component-contract.v1.json'));
	const themes = fs.readdirSync(path.join(root, 'themes')).filter((f) => f.endsWith('.kallopis.json')).sort()
		.map((f) => JSON.parse(read(`themes/${f}`)));
	const components = fs.readdirSync(path.join(root, 'components'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
		.map((id) => {
			const contractPath = `components/${id}/${id}.contract.json`;
			let contract;
			try {
				contract = JSON.parse(read(contractPath));
			} catch (error) {
				contract = { id, parseError: error.message };
			}
			return { id, css: read(`components/${id}/${id}.css`), contract, contractPath: path.join(root, contractPath) };
		});
	return { baseTree, base, packageSchema, contractSchema, themes, components };
}
