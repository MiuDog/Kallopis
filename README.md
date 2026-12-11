# Kallopis

**拿了就能用的 HTML/CSS 風格元件庫，以及線上編輯主題的 Style Studio。**

- **Kit**（[`kit/`](kit/)）：Kallopis 唯一的視覺標準。每個元件是一份只引用 token 的 CSS 加上一份機器可讀的規格；主題是 DTCG 格式的設計包。直接在網頁使用，或交給 AI 在任何框架做出外觀相同的元件。
- **Studio**（[`site/`](site/)）：GitHub Pages 上的靜態網站。瀏覽元件、匯入設計包、線上調整 token 與元件參數，匯出設計包、zip、離線 HTML 或列印成 PDF。

## 快速開始

```html
<link rel="stylesheet" href="kit/dist/tokens.css">
<link rel="stylesheet" href="kit/dist/kit.css">
<body class="klp-theme">
	<button type="button" class="klp-button klp-button--primary">儲存</button>
</body>
```

`kit/dist/` 由建置產生：

```powershell
node kit/scripts/build.mjs
```

給 AI 的入口是 [`kit/AGENTS.md`](kit/AGENTS.md) 與 [`kit/llms.txt`](kit/llms.txt)。

## 文件

| 文件 | 內容 |
| --- | --- |
| [規格](spec/html-kit-and-style-studio-v1.md) | 已接受的產品需求與驗收條件 |
| [架構](architecture.md) | 模組、相依方向與切片 |
| [Kit 說明](kit/README.md) | 使用方式、結構、指令 |
| [Token 對照](kit/MAPPING.md) | 舊 token 的刪除與合併紀錄 |

## 舊版

Flutter、React 套件與舊文件網站已於 2026-12-11 移除，可在 Git 歷史中查閱（最後一個包含它們的 commit 為 `c714026c`）。

## 授權

程式碼見 [LICENSE](LICENSE)；字型授權見 [`kit/fonts/`](kit/fonts/)。
