// Kit 檢查器：master-ui 檔案必須與鎖定的發行版逐檔相同（原樣搬入、不得修改）；內建設計包必須合法；入口文件必須存在。
// 用法：node scripts/check.mjs [kit 根目錄]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatError, parsePackage } from '../lib/package.mjs';
import { KIT_ROOT, readKit, VENDOR } from './kit-files.mjs';

export function checkVendor(root, lock) {
	const errors = [];
	const dir = path.join(root, VENDOR);
	const actual = new Set();
	(function walk(d) {
		for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
			const p = path.join(d, entry.name);
			if (entry.isDirectory()) walk(p);
			else actual.add(path.relative(dir, p).split(path.sep).join('/'));
		}
	})(dir);
	for (const [file, hash] of Object.entries(lock.files)) {
		if (!actual.has(file)) {
			errors.push(`[vendor-missing] ${VENDOR}/${file}：發行檔缺少這個檔案`);
			continue;
		}
		const digest = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, file))).digest('hex');
		if (digest !== hash) errors.push(`[vendor-modified] ${VENDOR}/${file}：內容與 @master/ui ${lock.version} 發行版不同；master-ui 必須原樣使用，客製請寫在設計包`);
		actual.delete(file);
	}
	for (const file of actual) errors.push(`[vendor-extra] ${VENDOR}/${file}：發行版沒有這個檔案`);
	return errors;
}

export function runCheck(root = KIT_ROOT) {
	const kit = readKit(root);
	const errors = checkVendor(root, kit.lock);
	if (kit.themeJson.version !== kit.lock.version) errors.push(`[vendor-version] theme.json 版本 ${kit.themeJson.version} 與鎖定版本 ${kit.lock.version} 不符`);
	for (const { file, data } of kit.themes) {
		const parsed = parsePackage(data, kit.context);
		if (!parsed.ok) errors.push(...parsed.errors.map((e) => `[theme] ${file}：${formatError(e)}`));
		else if (`${data.id}.kallopis.json` !== file) errors.push(`[theme] ${file}：檔名必須是 <id>.kallopis.json`);
		else if (!data.fonts) errors.push(`[theme] ${file}：內建風格必須指定字型（fonts）`);
	}
	for (const doc of ['AGENTS.md', 'llms.txt', 'README.md']) {
		if (!fs.existsSync(path.join(root, doc))) errors.push(`[docs] 缺少 ${doc}`);
	}
	return { errors, kit };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
	const root = process.argv[2] ? path.resolve(process.argv[2]) : KIT_ROOT;
	const { errors, kit } = runCheck(root);
	if (errors.length) {
		console.error(errors.join('\n'));
		console.error(`\n檢查失敗：${errors.length} 個問題`);
		process.exit(1);
	}
	console.log(`檢查通過：master-ui ${kit.lock.version}（${Object.keys(kit.lock.files).length} 個檔案未修改）、${kit.contracts.length} 個元件規格、${kit.context.base.size} 個 token、${kit.themes.length} 個內建設計包`);
}
