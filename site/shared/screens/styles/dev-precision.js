// 開發精密：程式編輯器，檔案樹、分頁、程式碼、問題清單與執行紀錄，鍵盤優先。
import './dev-precision.css';
import { icon, tr } from '../ui.js';

export default {
	title: { en: 'Code editor', 'zh-Hant': '程式編輯器' },
	html(lang) {
		const t = tr(lang);
		const code = `<span class="code-line">export async function deploy(project: Project) {</span>
<span class="code-line">  const build = await bundle(project.root, { minify: true });</span>
<span class="code-line code-line-highlight">  if (build.errors.length) throw new BuildError(build.errors);</span>
<span class="code-line">  // ${t('upload in parallel, then flip the alias', '平行上傳，再切換別名')}</span>
<span class="code-line">  await Promise.all(build.files.map(upload));</span>
<span class="code-line">  return alias(project.domain, build.id);</span>
<span class="code-line">}</span>`;
		return `
		<div class="kp-scr-dp">
			<header class="kp-scr-dp-top kp-scr-row kp-scr-spread">
				<div class="kp-scr-row">${icon('branch')}<strong>atlas</strong><span class="badge badge-sm badge-outline">main</span></div>
				<button type="button" class="btn btn-sm kp-scr-dp-cmd">${icon('search')}${t('Search or run a command', '搜尋或執行指令')}<span class="kbd">⌘K</span></button>
				<div class="kp-scr-row"><button type="button" class="btn btn-sm btn-quiet">${icon('play')}${t('Run', '執行')}</button><button type="button" class="btn btn-sm btn-primary">${t('Deploy', '部署')}</button></div>
			</header>
			<aside class="kp-scr-dp-side">
				<ul class="tree" aria-label="${t('Files', '檔案')}">
					<li><details class="tree-group" open><summary class="tree-item">${icon('folder')}src</summary><ul class="tree-sub">
						<li><a class="tree-item" href="#" aria-current="page">${icon('code')}deploy.ts</a></li>
						<li><a class="tree-item" href="#">${icon('code')}bundle.ts</a></li>
						<li><a class="tree-item" href="#">${icon('code')}upload.ts</a></li>
					</ul></details></li>
					<li><details class="tree-group"><summary class="tree-item">${icon('folder')}test</summary><ul class="tree-sub"><li><a class="tree-item" href="#">${icon('code')}deploy.test.ts</a></li></ul></details></li>
					<li><a class="tree-item" href="#">${icon('file')}package.json</a></li>
				</ul>
			</aside>
			<main class="kp-scr-dp-main">
				<nav class="tabs tabs-sm" aria-label="${t('Open files', '開啟的檔案')}"><a class="tabs-item" href="#" aria-current="page">deploy.ts</a><a class="tabs-item" href="#">bundle.ts</a></nav>
				<div class="code-panel"><div class="code-header"><span class="code-title">src/deploy.ts</span><span class="badge badge-sm badge-warning">${t('1 warning', '1 個警告')}</span></div><pre class="code-block code-numbered" tabindex="0"><code>${code}</code></pre></div>
				<section class="kp-scr-dp-panel kp-scr-stack" aria-label="${t('Run', '執行')}">
					<nav class="tabs tabs-sm" aria-label="${t('Panel', '面板')}"><a class="tabs-item" href="#">${t('Problems', '問題')} 1</a><a class="tabs-item" href="#" aria-current="page">${t('Output', '輸出')}</a></nav>
					<div class="trace">
						<div class="trace-step"><p class="trace-summary"><span class="trace-marker"></span>${t('Bundled 38 modules', '打包 38 個模組')}<span class="trace-meta">1.2s</span></p></div>
						<div class="trace-step"><p class="trace-summary"><span class="trace-marker"></span>${t('Type check passed', '型別檢查通過')}<span class="trace-meta">0.8s</span></p></div>
						<div class="trace-step" aria-busy="true"><p class="trace-summary"><span class="trace-marker"></span>${t('Uploading 112 files', '上傳 112 個檔案')}</p></div>
					</div>
				</section>
			</main>
			<footer class="kp-scr-dp-status kp-scr-row kp-scr-spread kp-scr-muted"><span class="kp-scr-row">${icon('check')}${t('0 errors · 1 warning', '0 個錯誤 · 1 個警告')}</span><span class="code-line">TypeScript · UTF-8 · Ln 4, Col 18</span></footer>
		</div>`;
	},
};
