# site/：Kallopis Studio（線上風格生成器）

規格：[HTML 風格元件庫與線上風格生成器 v1](../spec/html-kit-and-style-studio-v1.md)（ACCEPTED，2026-12-12 修訂：元件改用 master-ui）。

## 目的與範圍

在 GitHub Pages 上瀏覽 master-ui 元件、匯入 Kallopis 設計包、即時調整 token 與元件變數，並匯出設計包、主題 CSS、zip、離線 HTML 與可列印的 catalog。純靜態，所有處理在瀏覽器完成。

非目標：畫面組合、其他格式匯入、帳號與雲端儲存。

## 擁有路徑與公開介面

```
site/
	src/
		main.tsx、App.tsx、route.ts     shell 版面與 hash 路由
		kit.ts                          讀取 kit 的唯一入口：規格、token、schema、內建設計包
		chrome/Sidebar.tsx、ThemeBar.tsx
		catalog/Stage.tsx、Specimen.tsx 預覽舞台（原樣插入規格範例並掛上 master-ui 行為）、主題樣本板
		pages/HomePage、ComponentPage、ThemePage、ExportPage
		theme/store.ts                  編輯狀態：目前的設計包，存 localStorage
		export/bundle.ts                匯出
		studio.css                      只排版面，不畫元件外觀
	test/                             vitest
```

| 介面 | 對象 | 契約 |
| --- | --- | --- |
| 讀取 `kit/lib/*.mjs`、`kit/dist/tokens.json`、`kit/vendor/master-ui/`、`kit/themes/*`、`kit/schemas/*` | kit | 建置前先跑 kit 建置，檢查失敗即中止 |
| 網址 `#/`、`#/components/<name>`、`#/theme`、`#/export` | 使用者 | 深層連結與重新整理停在同一頁 |
| localStorage 鍵 `kallopis.studio.v2` | 使用者瀏覽器 | 內容為設計包 v2；無法解析或不合法時捨棄並回到預設主題 |

## 內部責任

- `theme/store` 是唯一狀態擁有者。每次修改先交給 `parsePackage`，合法才採用；不合法時回傳錯誤，套用的仍是上一個合法狀態。套用方式：`<link id="master-ui">` 指向 Moonstone 或 Paper 的整份 CSS，`<style id="studio-theme">` 寫入 `toCss` 輸出。
- 外框本身用 master-ui 的 class（shell、nav、segmented、select、input、table、list、badge、alert、code-block），主題變更時外框與預覽一起換膚；元件變數的修改也會套到 Studio 自己的同名元件。
- 預覽：`Stage` 把規格的 `example` 原樣放進頁面，呼叫 master-ui 的 `attach()` 掛上行為，卸載時清除；舞台設 `transform` 讓 fixed 元素留在舞台內。modifier 切換只作用在該 modifier 的 `of` 元素，同一 `exclusive` 群組互斥。
- 匯出只組裝 kit 已有的檔案：zip 內的 master-ui 檔與鎖定檔逐位元組相同（測試保證）。

## 測試狀態

`test/store.test.ts`：預設、切換、修改與還原、拒絕不合法值與匯入、保存與損壞回復。`test/export.test.ts`：設計包與主題 CSS、離線 catalog 無外部資源、zip 內容與 vendor 雜湊、匯回還原。列印預覽與整體視覺屬 human-pending。
