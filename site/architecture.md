# site/：Kallopis Studio（線上風格生成器）

規格：[HTML 風格元件庫與線上風格生成器 v1](../spec/html-kit-and-style-studio-v1.md)（ACCEPTED）。PLAN 狀態：READY，2026-12-11。

## 目的與範圍

在 GitHub Pages 上瀏覽 Kit 元件、匯入 Kallopis 設計包、即時調整主題 token 與元件參數，並匯出設計包、zip、離線 HTML 與可列印的 catalog。純靜態，所有處理在瀏覽器完成，不送資料到任何第三方。

非目標：畫面組合（ST-10）、其他格式匯入（ST-11）、帳號與雲端儲存、一鍵產生 PDF（ST-07 的 P2 部分）。

目前階段：Studio v1（0→1）。後續壓力：畫面組合會需要一塊「畫布」路由，所以路由表保持「路徑 → 頁面」的單一對照，日後加一條即可；現在不建立畫布相關結構。

## 擁有路徑與公開介面

```
site/
	package.json、vite.config.ts、tsconfig.json、index.html
	src/
		main.tsx、App.tsx、route.ts           路由（hash 路由，保證 Pages 深層連結與重新整理）
		chrome/                               Kit 外框的薄 React 包裝：只輸出 Kit 的 class 與結構，管理開關狀態
		pages/ComponentPage.tsx、FoundationsPage.tsx、ThemePage.tsx
		catalog/Playground.tsx、MetaPanel.tsx、ViewportFrame.tsx、ExampleView.tsx
		theme/store.ts                        編輯狀態：基準設計包＋覆寫值，存 localStorage
		export/zip.ts、html.ts、print.ts      匯出
	test/                                   vitest
NOTICE（repository 根）                    PactUI Apache-2.0 標示
```

| 介面 | 對象 | 契約 |
| --- | --- | --- |
| 讀取 `kit/lib/*.mjs`、`kit/dist/catalog.json`、`kit/dist/kit.css`、`kit/themes/*` | kit（提供者） | 只用 kit 公開介面；建置時 kit 檢查失敗就中止建置 |
| 網址 `#/components/<id>`、`#/foundations`、`#/theme` | 使用者 | 深層連結與重新整理停在同一頁 |
| 下載 `<id>.kallopis.json`、`<id>-kit.zip`、`<id>-catalog.html` | 使用者 | 先完整產生再觸發下載；產生失敗顯示錯誤，不下載不完整檔案 |
| localStorage 鍵 `kallopis.studio.v1` | 使用者瀏覽器 | 內容為 `{baseId, overrides}`；讀到無法解析的內容時捨棄並回到預設主題，不讓網站壞掉 |

## 內部責任與相依方向

```mermaid
flowchart LR
	Kit[kit/lib、kit/dist] --> Store[theme/store]
	Kit --> Catalog[catalog/]
	Store --> Chrome[chrome/]
	Store --> Catalog
	Store --> Export[export/]
	Kit --> Export
	Chrome --> Pages[pages/]
	Catalog --> Pages
	Route[route] --> App[App]
	Pages --> App
```

- `theme/store` 是唯一的狀態擁有者：持有基準設計包與覆寫值，透過 `kit/lib/package.mjs` 解析後，把 `toCss` 的輸出寫進一個 `<style>`，外框與預覽一起換膚（ST-02）。不另存第二份 token。
- 匯入走 `parsePackage`；失敗時 store 不變，只回報錯誤清單（ST-04）。
- 編輯單一值時先用同一套驗證檢查該值；不合法就標示錯誤，套用的仍是上一個合法值（ST-03）。
- `catalog/ExampleView` 用 `kit/lib/contract.mjs` 的 `renderExample` 產生 HTML 後插入；這是預覽唯一的渲染方式，不為元件手寫預覽。
- `export/` 只組裝 kit 已提供的內容：設計包 JSON、`toCss` 輸出、`kit/components/*`、`buildCatalogHtml` 的輸出、`kit/AGENTS.md`、`kit/llms.txt`、`kit/lib/`（讓 zip 內也能執行檢查器）。zip 用 `fflate`（MIT，瀏覽器端、無伺服器）。
- 列印（ST-07）：離線 catalog 內附 `@media print` 樣式，每個元件區塊 `break-inside: avoid`；Studio 的「列印／存成 PDF」按鈕開啟這份 HTML 並呼叫 `window.print()`。
- 禁止相依：kit 以外的 repository 目錄；`@pactui/*` 套件與 `lucide-react`；需要的圖示寫成內嵌 SVG，放在對應 Kit 元件的範例中。

## 選擇的結構與被否決方案

- 以 PactUI `apps/catalog` 為底改寫：沿用 App／route／ComponentPage／MetaPanel／Playground／ViewportFrame／ThemeEditor／store 的結構與互動。複製的檔案保留 Apache-2.0 標頭並註明修改，根目錄新增 NOTICE。`previews.tsx` 與 `@pactui/ui` 不沿用，改由 Kit 規格驅動。
- 外框用 Kit HTML＋薄 React 包裝（使用者選定方案 A）。被否決：直接用 `react/` 的元件，會讓 React 實作重新成為視覺來源，違反 CM-01／CM-04。
- hash 路由：GitHub Pages 沒有伺服器端改寫，hash 路由不需要 404 轉址技巧就能直接開深層連結。

## 本階段切片

前置：KIT-CHROME-1 完成（需要第一批元件、`catalog.json` 與 `package.mjs`）。

| 順序／ID | 需求 | 允許路徑 | 驗收證據 |
| --- | --- | --- | --- |
| 1 STUDIO-CATALOG-1 | ST-01、ST-02、ST-08（本機建置） | `site/`（除 `src/export/`）、根 `NOTICE` | `npm run build` 成功；瀏覽器中每個 catalog 元件都有頁面；直接開啟深層連結與重新整理停在原頁；切換內建主題時外框與預覽同時改變；原始碼搜尋不到第二份 token 或元件庫 |
| 2 STUDIO-EDIT-1 | ST-03、ST-04 | `site/src/theme/`、`site/src/pages/ThemePage.tsx`、`site/test/` 新檔 | vitest：合法匯入更新狀態、損壞檔／其他格式／錯版本被拒且狀態不變、不合法值保留上一個合法值；瀏覽器：改值即時反映、重新整理後編輯仍在、逐項重設與已改清單 |
| 3 STUDIO-EXPORT-1 | ST-05、ST-06、ST-07 | `site/src/export/`、匯出按鈕所在頁面 | 瀏覽器實際操作：改值 → 匯出 zip → 解壓後離線開啟 catalog.html 看到修改後的主題 → 把 zip 內設計包匯回 → 畫面還原；zip 內容通過 kit 檢查器；列印預覽中每個元件區塊完整（截圖） |
| 4 STUDIO-PUBLISH-1 | ST-09、ST-08（線上）、CM-04（標示） | `.github/workflows/pages.yml`、`.github/workflows/ci.yml`（新增 site job） | Pages workflow 只建置 `kit/` 與 `site/`；部署後首頁為 Studio，深層連結與重新整理正常（以 Pages API 回報的網址實測）；舊網站不在產物中 |

## 估算與里程碑

cold-start 估算；參照 PactUI `apps/catalog/src` 約 1.9k 行。模型沿用 session 設定，工具為本機 Node 24、Vite 與內建瀏覽器。

| 切片 | 估算 | 里程碑（累計） | 異常門檻 |
| --- | --- | --- | --- |
| STUDIO-CATALOG-1 | 30k–60k／2–4 小時 | M1 專案骨架、路由、外框換膚（20k／90 分）；M2 元件頁、Playground、說明面板、預覽寬度（50k／210 分） | 80k／300 分，或 Kit 缺少外框需要的元件 → 回 PLAN |
| STUDIO-EDIT-1 | 20k–40k／90–180 分鐘 | M1 store、匯入與測試（15k／70 分）；M2 編輯介面與瀏覽器驗證（35k／160 分） | 55k／240 分 |
| STUDIO-EXPORT-1 | 20k–40k／90–180 分鐘 | M1 設計包與 zip（15k／70 分）；M2 離線 HTML、列印與整條流程驗證（35k／160 分） | 55k／240 分 |
| STUDIO-PUBLISH-1 | 5k–10k／30–60 分鐘 | M1 workflow 切換與線上實測 | 15k／90 分，或部署需要新權限 → 停下問使用者 |

## CI 與發布決定

- `ci.yml` 的 Flutter、React job 保留原樣：兩者是移植參考，仍須能建置，不弱化、不刪除。STUDIO-PUBLISH-1 只新增 `kit`（`node --test` 與檢查器）與 `site`（建置與 vitest）兩個 job。
- `pages.yml` 改為只建置 `kit/` 與 `site/`。`tool/reference_site`、React example、Flutter web 的建置與其展示測試隨舊網站一起退出部署（ST-09）；這是退役，不是把檢查改成假通過。舊目錄已於 2026-12-11 移除。
- 部署仍以 `vars.KALLOPIS_PAGES_DEPLOY == 'true'` 為開關，不改 Pages 設定。

## 測試狀態與受保護路徑

進度：STUDIO-CATALOG-1、STUDIO-EDIT-1、STUDIO-EXPORT-1 已完成，STUDIO-PUBLISH-1 的 workflow 已切換。`site/test/` 有 store（匯入、拒絕、編輯、保存）與匯出（zip 解壓後跑 kit 檢查器、匯回還原）兩組測試；vitest 預設把 CSS 讀成空字串，因此測試設定開啟 `css.include`。列印預覽的視覺結果屬 human-pending。之後的 worker 不得修改既有測試。`site/architecture.md` 在 BUILD 中唯讀。
