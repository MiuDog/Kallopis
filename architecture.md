# Kallopis Repository Integration

[已接受規格](spec/html-kit-and-style-studio-v1.md)以原生 HTML/CSS 為唯一視覺標準。2026-12-12 起元件、token、行為與規格原樣採用 master-ui（`@master/ui` 2.4.0，MIT）；Kallopis 自製的 51 個 klp 元件與設計包 v1 已退場，只存在於 Git 歷史。

```mermaid
flowchart LR
	MU[kit/vendor/master-ui 原樣] --> Kit[kit/ 設計包、驗證、檢查器]
	Kit --> Site[site/ 首頁素材庫＋Studio]
	Kit --> Ports[外部移植：AI 依 Kit 產生的框架實作]
	Site --> Pages[GitHub Pages]
	Site --> Exports[設計包、主題 CSS、zip、離線 HTML、列印]
```

| 模組 | 架構 | 責任 |
| --- | --- | --- |
| `kit/` | [kit/architecture.md](kit/architecture.md) | 唯一視覺標準；master-ui 原樣鎖定；零相依 `lib/` 供 Node 與瀏覽器共用 |
| `site/` | [site/architecture.md](site/architecture.md) | 首頁風格素材庫與 Studio（瀏覽、編輯、匯入、匯出），Pages 發布 |

相依方向：`site/` 只讀 `kit/` 的 `lib/`、`vendor/master-ui/`、`themes/`、`schemas/`、`dist/`；`kit/` 不依賴任何其他目錄。

## 閘門

所有檢查收斂到單一入口 `check.mjs`（零相依），本機、推送前 hook 與 CI 都只呼叫它：

| 指令 | 跑什麼 |
| --- | --- |
| `node check.mjs fast` | kit `npm test`、site `npm test`（先建置 kit，再跑 vitest） |
| `node check.mjs full` | 再加 kit `node scripts/build.mjs`（內含檢查器，失敗即中止）與 site `npm run build`（型別檢查＋打包） |
| `node check.mjs report` | 彙整檢查紀錄：次數、首次通過率、失敗步驟、時間、推送、被擋下次數、main 上無紀錄的 commit |

- **推送前檢查**：`.githooks/pre-push`。要推送的 commit 必須有工作區乾淨時的 `check full` 通過紀錄；沒有紀錄而它正是 HEAD 時，hook 會自動代跑一次。緊急略過用 `git push --no-verify`，這次推送不會有紀錄，`report` 會列成 main 上無紀錄的 commit。
- **啟用**：`npm ci --prefix site`（或 `npm install`）會自動設定 `core.hooksPath = .githooks`；已有別的 `core.hooksPath` 時不覆蓋，只提示。也可手動執行 `node check.mjs install-hook`。
- **紀錄**：每次執行寫進 `.git/kallopis-check/`（不進版控）；推送時附到被推送的 commit 上，存成 git notes `refs/notes/kallopis-check` 並推到 GitHub，不同電腦與雲端 session 的紀錄都留得下來。同步失敗不擋推送。
- **CI**（`.github/workflows/ci.yml`）：每次 push 與 pull request 在雲端執行 `node check.mjs full --ci`，只當事後警報。
- 這是 AI 穩定開發流程的階段 1（2026-12-15 起試行一週，量基線後再定門檻）。依任務類型分流（資料遷移與 AI 功能走暫存分支）、凍結驗收條件與 agent hook 屬於後續階段。

Pages 部署仍以 `vars.KALLOPIS_PAGES_DEPLOY == 'true'` 為開關。
