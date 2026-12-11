# Kallopis Repository Integration

[已接受規格](spec/html-kit-and-style-studio-v1.md)以原生 HTML/CSS 為唯一視覺標準。舊的 Flutter、React 套件、`styles/` token 系統、`docs/` 與 `tool/reference_site` 已於 2026-12-11 依使用者決定移除，只存在於 Git 歷史。

```mermaid
flowchart LR
	Kit[kit/ 元件 CSS、規格、token、設計包] --> Site[site/ Studio]
	Kit --> Ports[外部移植：AI 依 Kit 產生的框架實作]
	Site --> Pages[GitHub Pages]
	Site --> Exports[設計包、zip、離線 HTML、列印]
```

| 模組 | 架構 | 責任 |
| --- | --- | --- |
| `kit/` | [kit/architecture.md](kit/architecture.md) | 唯一視覺標準；零相依 `lib/` 供 Node 與瀏覽器共用 |
| `site/` | [site/architecture.md](site/architecture.md) | Studio：catalog、編輯、匯入、匯出、Pages 發布 |

相依方向：`site/` 只讀 `kit/` 的 `lib/`、`components/`、`tokens/`、`themes/`、`schemas/`、`fonts/`；`kit/` 不依賴任何其他目錄。

## 切片

| 切片 | 狀態 |
| --- | --- |
| KIT-TOKENS-1 | 完成 |
| KIT-CHROME-1（併入 KIT-COMPONENTS-2） | 完成：51 個元件 |
| KIT-THEMES-1（P2） | 完成：舊主題轉為 24 個設計包，提前在移除 `styles/` 前進行 |
| STUDIO-CATALOG-1 | 完成 |
| STUDIO-EDIT-1 | 完成 |
| STUDIO-EXPORT-1 | 完成 |
| STUDIO-PUBLISH-1 | workflow 已切換；線上實測待合併到 main 並開啟部署開關後進行 |

## 閘門

CI（`.github/workflows/ci.yml`）在每次 push 與 pull request 執行：

- `kit`：`npm test`（設計包、規格、檢查器測試）與 `node scripts/build.mjs`（內含檢查器，失敗即中止）。
- `site`：`npm test`（store、匯入、匯出與 zip 檢查器測試）與 `npm run build`（先建置 kit，再型別檢查與打包）。
