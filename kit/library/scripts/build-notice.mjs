// 由 kit/library/sources.json 產生 kit/library/NOTICE.md：每個被復刻（風格配方、元件對應或自補元件的來源）的庫，
// 列出版權聲明、授權與版本。新增配方或元件後重新執行。
//
//   node kit/library/scripts/build-notice.mjs          產生
//   node kit/library/scripts/build-notice.mjs --check  只比對
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KIT_ROOT } from '../../scripts/kit-files.mjs';

const LIBRARY = path.join(KIT_ROOT, 'library');
const OUT = path.join(LIBRARY, 'NOTICE.md');
const json = (f) => JSON.parse(fs.readFileSync(path.join(LIBRARY, f), 'utf8'));

const MIT = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;

const LICENSE_URL = {
	'Apache-2.0': 'https://www.apache.org/licenses/LICENSE-2.0',
	'MPL-2.0': 'https://www.mozilla.org/MPL/2.0/',
	'BSD-2-Clause': 'https://opensource.org/license/bsd-2-clause',
	'BSD-3-Clause': 'https://opensource.org/license/bsd-3-clause',
	ISC: 'https://opensource.org/license/isc-license-txt',
	'CC0-1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
	Unlicense: 'https://unlicense.org/',
	'0BSD': 'https://opensource.org/license/0bsd',
};

export function usedLibraries() {
	const sources = json('sources.json');
	const styles = json('styles.json');
	const { mappings } = json('components.json');
	const descriptors = fs.readdirSync(path.join(LIBRARY, 'components')).filter((f) => f.endsWith('.json'))
		.map((f) => JSON.parse(fs.readFileSync(path.join(LIBRARY, 'components', f), 'utf8')));
	const uses = new Map();
	const mark = (id, what) => { if (!uses.has(id)) uses.set(id, new Set()); uses.get(id).add(what); };
	for (const r of styles.styles) mark(r.source.library, '風格');
	for (const m of mappings) mark(m.library, '元件對照');
	for (const d of descriptors) for (const b of d.source.basedOn) mark(b.library, '元件');
	return sources.libraries.filter((l) => uses.has(l.id)).map((l) => ({ ...l, uses: [...uses.get(l.id)] }));
}

export function renderNotice() {
	const libs = usedLibraries();
	const lines = [
		'# 第三方聲明（開源 UI 庫）',
		'',
		'由 `kit/library/scripts/build-notice.mjs` 依 `kit/library/sources.json` 產生，請勿手改。',
		'',
		'Kallopis 的「設計」頁收錄下列開源 UI 庫的風格與元件。風格只取其公開的設計值（主色、文字色、狀態色、圓角、字級），換算成 Kallopis 設計包；元件依其結構與行為以 master-ui 的 token 重新撰寫，沒有複製來源程式碼。各庫的名稱與商標屬於其所有者，Kallopis 與它們沒有隸屬或背書關係。',
		'',
		'| 庫 | 版本 | 授權 | 版權聲明 | 用途 | 原始碼 |',
		'| --- | --- | --- | --- | --- | --- |',
		...libs.map((l) => `| ${l.name} | ${l.version ?? ''} | ${l.license} | ${(l.copyright ?? '').replace(/\|/g, '\\|')} | ${l.uses.join('、')} | ${l.repository ?? l.homepage ?? ''} |`),
		'',
	];
	const licenses = [...new Set(libs.map((l) => l.license))].sort();
	lines.push('## 授權全文', '');
	for (const license of licenses) {
		const names = libs.filter((l) => l.license === license).map((l) => l.name).join('、');
		lines.push(`### ${license}`, '', `適用：${names}。`, '');
		if (license === 'MIT') lines.push('以上各庫的版權聲明見上表，並適用下列授權條款：', '', '```text', MIT, '```', '');
		else lines.push(`全文：${LICENSE_URL[license] ?? '見各庫原始碼的 LICENSE 檔'}`, '');
	}
	return `${lines.join('\n').trimEnd()}\n`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
	const text = renderNotice();
	const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
	if (process.argv.includes('--check')) {
		if (current !== text) { console.error('kit/library/NOTICE.md 與 sources.json 不一致，請執行 build-notice.mjs'); process.exit(1); }
		console.log('檢查完成');
	} else {
		if (current !== text) fs.writeFileSync(OUT, text);
		console.log(`產生完成：${usedLibraries().length} 個庫`);
	}
}
