# Kallopis

**拿了就能用的 HTML/CSS 元件庫，以及線上編輯主題的 Style Studio。**

- **Kit**（[`kit/`](kit/)）：唯一的視覺標準。140 個元件、212 個主題 token、互動行為腳本與機器可讀規格，原樣採用 [master-ui](https://ui.master.co)（`@master/ui` 2.4.0，MIT）；Kallopis 以「設計包」在其上做主題。
- **網站**（[`site/`](site/)）：GitHub Pages 上的靜態網站，分兩頁。
  - 首頁：多種設計風格的元件素材庫。每一套風格都用同一組 master-ui 元件呈現，可依類別瀏覽全部元件並複製 HTML。預設風格是 Kallopis 暖紙。
  - Studio（`studio/`）：瀏覽元件、切換 modifier 與寬度、匯入設計包、線上調整 token 與元件變數，匯出設計包、主題 CSS、zip、離線 HTML 或列印成 PDF。

## 快速開始

```html
<link rel="stylesheet" href="kit/vendor/master-ui/dist/standalone.css">
<link rel="stylesheet" href="kit/dist/themes/moonstone.css">

<button type="button" class="btn btn-primary">儲存</button>
```

`kit/dist/` 由建置產生：

```powershell
node kit/scripts/build.mjs
```

本機開啟網站（首頁在 `http://localhost:5173/`，Studio 在 `http://localhost:5173/studio/`）：

```powershell
npm --prefix site run dev
```

推送前要通過檢查入口（`node check.mjs full`）；安裝 site 套件後推送前檢查會自動啟用，說明見[架構](architecture.md)的「閘門」。

給 AI 的入口是 [`kit/AGENTS.md`](kit/AGENTS.md) 與 [`kit/llms.txt`](kit/llms.txt)。

## 文件

| 文件 | 內容 |
| --- | --- |
| [規格](spec/html-kit-and-style-studio-v1.md) | 已接受的產品需求與驗收條件 |
| [架構](architecture.md) | 模組、相依方向與閘門 |
| [Kit 說明](kit/README.md) | 使用方式、結構、指令、升級 master-ui |

## 舊版

Flutter、React 套件與舊文件網站已於 2026-12-11 移除（最後一個包含它們的 commit 為 `c714026c`）；Kallopis 自製的 klp 元件與設計包 v1 於 2026-12-12 改由 master-ui 取代。兩者都可在 Git 歷史中查閱。

## 授權

程式碼見 [LICENSE](LICENSE)；master-ui 與其他第三方標示見 [NOTICE](NOTICE)。
