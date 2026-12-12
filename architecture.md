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

CI（`.github/workflows/ci.yml`）在每次 push 與 pull request 執行：

- `kit`：`npm test`（設計包、vendor 鎖定、檢查器測試）與 `node scripts/build.mjs`（內含檢查器，失敗即中止）。
- `site`：`npm test`（store、匯入、匯出測試）與 `npm run build`（先建置 kit，再型別檢查與打包）。

Pages 部署仍以 `vars.KALLOPIS_PAGES_DEPLOY == 'true'` 為開關。
