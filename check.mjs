#!/usr/bin/env node
// Kallopis 檢查入口：所有「通過」都等於這支指令回傳 0。pre-push hook 與 CI 都只呼叫它。
//
//   node check.mjs fast       kit 測試＋site 測試（開發中常跑）
//   node check.mjs full       再加 kit 建置（含檢查器）與 site 建置（型別檢查＋打包）；推送前必過
//   node check.mjs report     彙整試行紀錄（預設最近 7 天，可加 --since=2026-12-15、--json）
//   node check.mjs pre-push   由 .githooks/pre-push 呼叫，不要手動執行
//   node check.mjs install-hook  讓這個 clone 使用 .githooks/（site 的 npm ci／npm install 會自動執行）
//
// 紀錄：每次執行寫一行到 .git/kallopis-check/pending.jsonl（不進版控）。推送成功前，紀錄會附到被推送的
// commit 上，存在 git notes（refs/notes/kallopis-check）並一起推到 GitHub，讓不同電腦與雲端 session 的紀錄
// 都留得下來。notes 同步失敗不會擋推送，紀錄留在本機，下次推送再補上。
//
// 零相依，只用 Node 內建模組。說明見 architecture.md「閘門」。

import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const NOTES = 'refs/notes/kallopis-check';
const NOTES_REMOTE = 'refs/notes/kallopis-check-remote';
const WIN = process.platform === 'win32';

const STEPS = {
	'kit:test': { cwd: 'kit', cmd: 'npm', args: ['test'] },
	'kit:build': { cwd: 'kit', cmd: process.execPath, args: ['scripts/build.mjs'] },
	'site:test': { cwd: 'site', cmd: 'npm', args: ['test'] },
	'site:build': { cwd: 'site', cmd: 'npm', args: ['run', 'build'] },
};
const MODES = {
	fast: ['kit:test', 'site:test'],
	full: ['kit:test', 'kit:build', 'site:test', 'site:build'],
};

// ---------- git 與紀錄 ----------

function git(args, opts = {}) {
	const r = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', timeout: opts.timeout ?? 120_000, input: opts.input });
	return { ok: r.status === 0, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
}

function storeDir() {
	const common = git(['rev-parse', '--git-common-dir']);
	if (!common.ok) return null;
	const dir = join(isAbsolute(common.out) ? common.out : join(ROOT, common.out), 'kallopis-check');
	mkdirSync(dir, { recursive: true });
	return dir;
}

function readJsonl(file) {
	if (!file || !existsSync(file)) return [];
	return readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap((line) => {
		try { return [JSON.parse(line)]; } catch { return []; }
	});
}

function actor() {
	if (process.env.KALLOPIS_ACTOR) return process.env.KALLOPIS_ACTOR;
	if (process.env.CLAUDECODE) return 'claude-code';
	return 'unknown';
}

function record(entry) {
	const dir = storeDir();
	if (!dir) return;
	appendFileSync(join(dir, 'pending.jsonl'), JSON.stringify({ v: 1, at: new Date().toISOString(), actor: actor(), ...entry }) + '\n');
}

function head() {
	return git(['rev-parse', 'HEAD']).out;
}

function isDirty() {
	return git(['status', '--porcelain']).out.length > 0;
}

// ---------- 執行檢查 ----------

function runMode(mode, trigger) {
	const names = MODES[mode];
	const sha = head();
	const dirty = isDirty();
	const steps = [];
	const started = Date.now();
	let failed = null;

	if (!existsSync(join(ROOT, 'site', 'node_modules'))) {
		failed = 'setup';
		console.error('\n✗ site 還沒安裝套件。先執行：npm ci --prefix site\n');
	} else {
		for (const name of names) {
			const step = STEPS[name];
			console.log(`\n▶ ${name}`);
			const t = Date.now();
			const r = spawnSync(step.cmd, step.args, { cwd: join(ROOT, step.cwd), stdio: 'inherit', shell: WIN && step.cmd === 'npm' });
			const ok = r.status === 0;
			steps.push({ name, ok, ms: Date.now() - t });
			if (!ok) { failed = name; break; }
		}
	}

	const ok = failed === null;
	const ms = Date.now() - started;
	if (trigger !== 'ci') record({ kind: 'run', mode, trigger, head: sha, dirty, ok, failed, steps, ms, platform: process.platform });

	console.log(`\n${ok ? '✓' : '✗'} check ${mode}${ok ? ' 通過' : ` 失敗（${failed}）`}，${(ms / 1000).toFixed(1)} 秒`);
	for (const s of steps) console.log(`  ${s.ok ? '✓' : '✗'} ${s.name.padEnd(10)} ${(s.ms / 1000).toFixed(1)} 秒`);
	if (ok && mode === 'full' && dirty && trigger !== 'ci') {
		console.log('  注意：工作區有未提交的改動，這次通過不算推送用的紀錄。commit 後再跑一次 full。');
	}
	return ok;
}

function hasFullPass(sha) {
	const dir = storeDir();
	const all = [...readJsonl(join(dir, 'pending.jsonl')), ...readJsonl(join(dir, 'pushed.jsonl'))];
	return all.some((r) => r.kind === 'run' && r.mode === 'full' && r.ok && !r.dirty && r.head === sha);
}

// ---------- pre-push ----------

const ZERO = /^0+$/;

function readStdin() {
	try { return readFileSync(0, 'utf8'); } catch { return ''; }
}

function prePush(remote) {
	const lines = readStdin().split('\n').map((l) => l.trim()).filter(Boolean);
	const pushes = [];
	const blocks = [];

	for (const line of lines) {
		const [localRef, localSha, remoteRef, remoteSha] = line.split(/\s+/);
		if (!localSha || ZERO.test(localSha) || !remoteRef?.startsWith('refs/heads/')) continue;
		if (!hasFullPass(localSha)) {
			if (localSha === head() && !isDirty()) {
				console.log(`\n推送前檢查：${remoteRef.replace('refs/heads/', '')} 的 ${localSha.slice(0, 7)} 還沒有 check full 通過紀錄，現在執行。`);
				if (!runMode('full', 'pre-push')) {
					blocks.push({ ref: remoteRef, sha: localSha, reason: 'check-failed' });
					continue;
				}
			} else {
				const reason = localSha === head() ? 'dirty-worktree' : 'not-head';
				blocks.push({ ref: remoteRef, sha: localSha, reason });
				continue;
			}
		}
		pushes.push({ localRef, localSha, remoteRef, remoteSha });
	}

	if (blocks.length) {
		for (const b of blocks) record({ kind: 'block', ref: b.ref, sha: b.sha, reason: b.reason });
		console.error('\n✗ 推送已擋下：');
		for (const b of blocks) {
			const why = { 'check-failed': 'check full 沒有通過', 'dirty-worktree': '工作區有未提交的改動，無法在推送前代跑檢查', 'not-head': '要推送的 commit 不是目前的 HEAD，請先切到它並執行 node check.mjs full' }[b.reason];
			console.error(`  ${b.ref.replace('refs/heads/', '')} ${b.sha.slice(0, 7)}：${why}`);
		}
		console.error('\n修好後再推。緊急時可用 git push --no-verify 略過，但這次推送不會有紀錄，週報會算成「無紀錄推送」。\n');
		return false;
	}

	if (pushes.length) attachNotes(remote, pushes);
	return true;
}

// 把待送的紀錄附到被推送的 commit：最新的 commit 帶完整紀錄，同一次推送的其他 commit 只標記屬於哪次推送。
function attachNotes(remote, pushes) {
	const dir = storeDir();
	const pendingFile = join(dir, 'pending.jsonl');
	const pending = existsSync(pendingFile) ? readFileSync(pendingFile, 'utf8') : '';

	fetchNotes(remote);
	const at = new Date().toISOString();
	for (const p of pushes) {
		const range = ZERO.test(p.remoteSha) ? [p.localSha, '--not', `--remotes=${remote}`] : [p.localSha, `^${p.remoteSha}`];
		const commits = git(['rev-list', '--max-count=200', ...range]).out.split('\n').filter(Boolean);
		const push = JSON.stringify({ v: 1, kind: 'push', at, actor: actor(), ref: p.remoteRef, sha: p.localSha, commits: commits.length });
		addNote(p.localSha, (pending.trim() ? pending.trim() + '\n' : '') + push);
		for (const c of commits) {
			if (c !== p.localSha) addNote(c, JSON.stringify({ v: 1, kind: 'in-push', tip: p.localSha, ref: p.remoteRef, at }));
		}
	}

	// 送出後把待送紀錄移到 pushed.jsonl，pre-push 仍能用它判斷「這個 commit 已經通過」。
	if (existsSync(pendingFile)) {
		appendFileSync(join(dir, 'pushed.jsonl'), readFileSync(pendingFile, 'utf8'));
		writeFileSync(pendingFile, '');
	}

	const r = git(['push', '--no-verify', '--quiet', remote, `${NOTES}:${NOTES}`], { timeout: 60_000 });
	if (!r.ok) console.warn(`（紀錄同步到 ${remote} 失敗，留在本機，下次推送再補上：${r.err.split('\n').pop()}）`);
}

function addNote(sha, text) {
	const r = git(['notes', `--ref=${NOTES}`, 'append', '-F', '-', sha], { input: text + '\n' });
	if (!r.ok) console.warn(`（無法寫入 ${sha.slice(0, 7)} 的紀錄：${r.err}）`);
}

function fetchNotes(remote) {
	const f = git(['fetch', '--quiet', remote, `+${NOTES}:${NOTES_REMOTE}`], { timeout: 60_000 });
	if (!f.ok) return false; // 遠端還沒有紀錄，或連不上
	if (git(['rev-parse', '--verify', '--quiet', NOTES]).ok) {
		const m = git(['notes', `--ref=${NOTES}`, 'merge', '--quiet', '-s', 'cat_sort_uniq', NOTES_REMOTE]);
		if (!m.ok) console.warn(`（合併遠端紀錄失敗：${m.err}）`);
	} else {
		git(['update-ref', NOTES, NOTES_REMOTE]);
	}
	return true;
}

// ---------- report ----------

function report(args) {
	const json = args.includes('--json');
	const sinceArg = args.find((a) => a.startsWith('--since='))?.slice(8);
	const since = sinceArg ? new Date(sinceArg) : new Date(Date.now() - 7 * 86400_000);
	const remote = 'origin';

	fetchNotes(remote);
	const shallow = git(['rev-parse', '--is-shallow-repository']).out === 'true';
	if (shallow) git(['fetch', '--quiet', `--shallow-since=${since.toISOString().slice(0, 10)}`, remote, 'main'], { timeout: 120_000 });

	// 讀全部紀錄（遠端 notes＋本機待送），同一行只算一次。
	const lines = new Set();
	const noted = new Set();
	const list = git(['notes', `--ref=${NOTES}`, 'list']).out.split('\n').filter(Boolean);
	if (list.length) {
		const blobs = list.map((l) => l.split(' ')[0]);
		for (const l of list) noted.add(l.split(' ')[1]);
		const out = spawnSync('git', ['cat-file', '--batch'], { cwd: ROOT, encoding: 'utf8', input: blobs.join('\n') + '\n', maxBuffer: 256 * 1024 * 1024 }).stdout || '';
		for (const line of out.split('\n')) if (line.startsWith('{')) lines.add(line);
	}
	const dir = storeDir();
	for (const f of ['pending.jsonl', 'pushed.jsonl']) {
		if (dir && existsSync(join(dir, f))) for (const line of readFileSync(join(dir, f), 'utf8').split('\n')) if (line.startsWith('{')) lines.add(line);
	}
	const recs = [...lines].flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }).filter((r) => new Date(r.at) >= since);

	const runs = recs.filter((r) => r.kind === 'run');
	const full = runs.filter((r) => r.mode === 'full');
	const pushes = recs.filter((r) => r.kind === 'push');
	const blocks = recs.filter((r) => r.kind === 'block');

	// 每個 commit 第一次 check full 是否就通過（依時間排序）。
	const byHead = new Map();
	for (const r of [...full].filter((r) => !r.dirty).sort((a, b) => a.at.localeCompare(b.at))) {
		if (!byHead.has(r.head)) byHead.set(r.head, []);
		byHead.get(r.head).push(r);
	}
	const firstTry = [...byHead.values()].filter((rs) => rs[0].ok).length;

	const stepFails = {};
	for (const r of runs) if (!r.ok && r.failed) stepFails[r.failed] = (stepFails[r.failed] || 0) + 1;

	const durations = full.filter((r) => r.ok).map((r) => r.ms).sort((a, b) => a - b);
	const pct = (q) => (durations.length ? durations[Math.min(durations.length - 1, Math.floor(q * durations.length))] : null);

	// main 上這段期間的 commit，沒有任何紀錄的就是繞過檢查（或還沒裝 hook）推上去的。
	const mainRef = git(['rev-parse', '--verify', '--quiet', `${remote}/main`]).ok ? `${remote}/main` : 'main';
	const mainCommits = git(['rev-list', `--since=${since.toISOString()}`, mainRef]).out.split('\n').filter(Boolean);
	const unrecorded = mainCommits.filter((c) => !noted.has(c));

	const count = (arr, key) => arr.reduce((m, r) => ((m[r[key]] = (m[r[key]] || 0) + 1), m), {});
	const data = {
		since: since.toISOString(),
		runs: { total: runs.length, pass: runs.filter((r) => r.ok).length, byMode: count(runs, 'mode'), byTrigger: count(runs, 'trigger'), byActor: count(runs, 'actor') },
		full: { commits: byHead.size, firstTryPass: firstTry, medianMs: pct(0.5), p90Ms: pct(0.9) },
		failedSteps: stepFails,
		pushes: { total: pushes.length, byActor: count(pushes, 'actor'), checkRunInHook: runs.filter((r) => r.trigger === 'pre-push').length },
		blocks: { total: blocks.length, byReason: count(blocks, 'reason') },
		main: { commits: mainCommits.length, unrecorded: unrecorded.length, unrecordedShas: unrecorded.map((c) => c.slice(0, 7)) },
	};

	if (json) { console.log(JSON.stringify(data, null, 2)); return true; }
	const fmt = (o) => (Object.keys(o).length ? Object.entries(o).map(([k, v]) => `${k} ${v}`).join('、') : '無');
	const sec = (ms) => (ms == null ? '—' : `${(ms / 1000).toFixed(1)} 秒`);
	console.log(`Kallopis 檢查紀錄（${data.since.slice(0, 10)} 起）

檢查次數        ${data.runs.total} 次，通過 ${data.runs.pass} 次（${fmt(data.runs.byMode)}）
觸發方式        ${fmt(data.runs.byTrigger)}
執行者          ${fmt(data.runs.byActor)}
check full 首次通過  ${data.full.firstTryPass}／${data.full.commits} 個 commit
check full 時間  中位數 ${sec(data.full.medianMs)}，P90 ${sec(data.full.p90Ms)}
失敗在哪一步    ${fmt(data.failedSteps)}
推送            ${data.pushes.total} 次（${fmt(data.pushes.byActor)}）；hook 代跑檢查 ${data.pushes.checkRunInHook} 次
被擋下          ${data.blocks.total} 次（${fmt(data.blocks.byReason)}）
main 無紀錄 commit  ${data.main.unrecorded}／${data.main.commits}${data.main.unrecorded ? `：${data.main.unrecordedShas.join(' ')}` : ''}`);
	return true;
}

// ---------- install-hook ----------

function installHook() {
	if (process.env.CI) return true;
	const top = git(['rev-parse', '--show-toplevel']);
	if (!top.ok) return true; // 不是 git clone（例如解壓的原始碼），略過
	const current = git(['config', '--get', 'core.hooksPath']).out;
	if (current === '.githooks') return true;
	if (current) {
		console.warn(`[kallopis] core.hooksPath 已設為 ${current}，未覆蓋；推送前檢查不會生效。要啟用請執行：git config core.hooksPath .githooks`);
		return true;
	}
	const r = git(['config', 'core.hooksPath', '.githooks']);
	console.log(r.ok ? '[kallopis] 已啟用推送前檢查（core.hooksPath = .githooks）' : `[kallopis] 無法設定 core.hooksPath：${r.err}`);
	return true;
}

// ---------- main ----------

const [cmd, ...rest] = process.argv.slice(2);
let ok;
if (cmd === 'fast' || cmd === 'full') ok = runMode(cmd, rest.includes('--ci') ? 'ci' : 'manual');
else if (cmd === 'pre-push') ok = prePush(rest[0] || 'origin');
else if (cmd === 'report') ok = report(rest);
else if (cmd === 'install-hook') ok = installHook();
else {
	console.log('用法：node check.mjs fast | full | report [--since=YYYY-MM-DD] [--json] | install-hook');
	ok = cmd === undefined || cmd === 'help';
}
process.exit(ok ? 0 : 1);
