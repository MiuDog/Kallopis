// HK-02／HK-03 檢查器：元件 CSS 只能引用 token、規格必須合法、範例只用已登記的 class、公開 token 都要被使用。
// 用法：node scripts/check.mjs [kit 根目錄]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parsePackage, formatError } from '../lib/package.mjs';
import { checkKit, formatCheckError } from '../lib/contract.mjs';
import { readKit, KIT_ROOT } from './kit-files.mjs';

export function runCheck(root = KIT_ROOT) {
	const kit = readKit(root);
	const errors = [];
	for (const component of kit.components) {
		if (component.contract.parseError) errors.push(`[contract-json] ${component.id}：規格不是合法 JSON：${component.contract.parseError}`);
	}
	const valid = kit.components.filter((c) => !c.contract.parseError);
	const result = checkKit(valid, { base: kit.base, schema: kit.contractSchema });
	errors.push(...result.errors.map(formatCheckError));
	for (const theme of kit.themes) {
		const parsed = parsePackage(theme, { schema: kit.packageSchema, base: kit.base });
		if (!parsed.ok) errors.push(...parsed.errors.map((e) => `[theme] ${theme.id}：${formatError(e)}`));
	}
	return { errors, kit, usage: result.usage };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
	const root = process.argv[2] ? path.resolve(process.argv[2]) : KIT_ROOT;
	const { errors, kit } = runCheck(root);
	if (errors.length) {
		console.error(errors.join('\n'));
		console.error(`\n檢查失敗：${errors.length} 個問題`);
		process.exit(1);
	}
	console.log(`檢查通過：${kit.components.length} 個元件、${kit.base.size} 個公開 token、${kit.themes.length} 個內建主題`);
}
