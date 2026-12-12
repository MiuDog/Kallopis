// kit/library：開源庫的風格與元件。來源與授權要對得上，產物要與來源一致，畫面只用存在的元件。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { KIT_ROOT, readKit } from '../scripts/kit-files.mjs';
import { buildAll, readLibrary } from '../library/scripts/build-styles.mjs';
import { buildScreens, SCREENS } from '../library/scripts/build-screens.mjs';
import { buildCatalog, readDescriptors } from '../library/scripts/build-components.mjs';
import { renderNotice, usedLibraries } from '../library/scripts/build-notice.mjs';

const LIBRARY = path.join(KIT_ROOT, 'library');
const { sources, styles } = readLibrary();
const libraries = new Map(sources.libraries.map((l) => [l.id, l]));
const allowedLicenses = new Set(sources.policy.allowed);

test('來源清單：每個庫的判定與授權一致', () => {
	for (const lib of sources.libraries) {
		if (lib.verdict === 'allowed') assert.ok(allowedLicenses.has(lib.license), `${lib.id} 標為 allowed，但授權 ${lib.license} 不在政策內`);
		else assert.equal(lib.status, 'excluded', `${lib.id} 被排除，status 應為 excluded`);
		if (lib.verdict === 'excluded') assert.ok(lib.notes, `${lib.id} 被排除，要寫原因`);
	}
});

test('風格配方：來源都是允許復刻的庫，id 不重複，畫面存在', () => {
	const ids = new Set();
	for (const recipe of styles.styles) {
		assert.ok(!ids.has(recipe.id), `重複的配方 ${recipe.id}`);
		ids.add(recipe.id);
		const lib = libraries.get(recipe.source.library);
		assert.ok(lib, `${recipe.id} 的來源 ${recipe.source.library} 不在 sources.json`);
		assert.equal(lib.verdict, 'allowed', `${recipe.id} 的來源 ${lib.id} 不允許復刻`);
		assert.ok(SCREENS[recipe.screen], `${recipe.id} 的畫面 ${recipe.screen} 不存在`);
	}
});

test('風格配方產生的設計包都通過規則，且與 kit/themes 一致', () => {
	const { problems, report } = buildAll({ write: false });
	assert.deepEqual(problems, []);
	assert.equal(report.length, styles.styles.length);
	for (const recipe of styles.styles) {
		const pkg = JSON.parse(fs.readFileSync(path.join(KIT_ROOT, 'themes', `${recipe.id}.kallopis.json`), 'utf8'));
		assert.match(pkg.author, new RegExp(libraries.get(recipe.source.library).license.replace(/[.+]/g, '\\$&')), `${recipe.id} 的 author 要寫授權`);
	}
});

test('整頁畫面與元件規格一致，只用存在的元件', () => {
	assert.deepEqual(buildScreens({ write: false }), []);
	const names = new Set(readKit().contracts.map((c) => c.name));
	for (const [id, screen] of Object.entries(SCREENS)) {
		for (const name of [...(screen.side ?? []), ...screen.main.flat()]) assert.ok(names.has(name), `${id} 用了不存在的元件 ${name}`);
	}
});

test('元件目錄：自補元件的描述與 CSS 對得上，catalog.json 是最新的', () => {
	const { catalog, problems } = buildCatalog();
	assert.deepEqual(problems, []);
	assert.equal(fs.readFileSync(path.join(LIBRARY, 'catalog.json'), 'utf8'), `${JSON.stringify(catalog, null, '\t')}\n`);
	for (const { data } of readDescriptors()) {
		assert.ok(data.source.basedOn.length > 0, `${data.name} 要寫參考來源`);
		assert.ok(catalog.components.some((c) => c.name === data.name && c.origin === 'kallopis'));
	}
});

test('NOTICE.md 列出每個用到的庫，且是最新的', () => {
	const notice = fs.readFileSync(path.join(LIBRARY, 'NOTICE.md'), 'utf8');
	assert.equal(notice, renderNotice());
	for (const lib of usedLibraries()) {
		assert.equal(lib.verdict, 'allowed', `${lib.id} 不允許復刻卻被使用`);
		assert.ok(lib.copyright, `${lib.id} 缺版權聲明`);
		assert.ok(notice.includes(lib.copyright), `NOTICE.md 缺 ${lib.id} 的版權聲明`);
	}
});
