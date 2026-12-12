# Kallopis：HTML 風格元件庫與線上風格生成器 v1

日期：2026-12-11。

擁有模組：Kallopis 共通設計規範；新增 HTML 風格元件庫（暫名 `kit/`）與線上風格生成器（暫名 `site/`，以下稱 Studio）。

階段：0→1。HTML 元件庫與 Studio 為新建；既有 React／Flutter 的預設視覺是抽取來源，不是重設計的起點。

目標版本：Kit v1 ＋ Studio v1。

狀態：DEFINE／ACCEPTED（2026-12-11 使用者接受全文，含 ST-07 做法）；PLAN 見 [kit 架構](../kit/architecture.md) 與 [site 架構](../site/architecture.md)。

## 目標與動機

Kallopis 的定位收斂為兩件事：

1. **隨拿即用的風格元件庫**：不必替每個框架提供實作，但要確保 AI 拿到參數與規格後，能在任何框架做出視覺一模一樣的元件。原生 HTML/CSS 是唯一的視覺標準答案；因框架能力造成的差異，由該框架的移植負責。
2. **線上風格生成器（GitHub Pages）**：定位不是專業的視覺設計工具，而是讓人快速瀏覽元件呈現、匯入 Kallopis 設計包、線上調整，並匯出可以直接交給 AI 使用的 zip／html／pdf。

現況的落差：React 套件為 `private`、Flutter 為 `publish_to: none`，無法拿了就用；給 AI 的資料散在 800 多份 Markdown 中，而且混有開發過程紀錄；Web 端只有 46 個 React 元件能在瀏覽器展示。

## 需求與決策

| ID | 目標版本 | 優先級 | 需求或決策 | 可觀察驗收 | 狀態 |
| --- | --- | --- | --- | --- | --- |
| CM-01 | v1 | P1 | Kallopis 的交付物是 HTML 風格元件庫與 Studio。原生 HTML/CSS 是視覺權威；Flutter、React 等都是依它移植的實作。 | 任一元件的外觀可由 `kit/` 的 CSS、規格與 token 單獨重現，不需要讀任何框架程式碼。 | accepted |
| CM-02 | v1 | P1 | Kit v1 的視覺從現行 Kallopis 預設風格抽取（正式語意規範＋React 現行 CSS），不藉此重設顏色、幾何、圖示或 hover／selected 等已接受視覺。 | 每個 Kit 元件的預設樣式可追溯到現行來源；與現行 React 元件並排比對時，差異都列在規格中並附理由。 | accepted |
| CM-03 | v1 | P1 | 「Kallopis 設計包」是唯一的交換格式：Studio 只匯入這個格式，匯出 zip 也內含它。使用者授權依普遍標準定義：token 採 W3C Design Tokens Community Group 格式（DTCG 2025.10，`$type`／`$value`／`$description`），外層以 Kallopis manifest 包裝（見下方「設計包格式」）。 | 格式有 JSON Schema 與版本號；token 部分可被一般 DTCG 工具讀取；Studio 匯出的設計包可原樣匯回並還原相同畫面。 | accepted |
| CM-04 | v1 | P1 | 既有 `flutter/`、`react/` 不再是視覺權威。原 consumer（Planist）已封存，本版不承擔對任何 consumer 的公開 API 相容義務。2026-12-11 使用者決定移除舊架構：`flutter/`、`react/`、`styles/`、`docs/`、`templates/`、`tool/` 自 repository 刪除，只保留在 Git 歷史。 | 這些目錄不在 repository 中；Kit 與 Studio 不依賴它們。 | accepted（修訂：移除） |
| CM-05 | v1 | P2 | 將 `styles/themes/` 現有主題轉成 Kallopis 設計包，作為 Studio 的內建主題。 | 在 Studio 的主題選單中可切換每一個轉好的主題。 | done（12 套主題各轉成淺色、深色兩個設計包，在移除 `styles/` 前完成） |
| HK-01 | Kit v1 | P1 | 每個元件包含：一份只引用 `--klp-*` 變數的 CSS，以及一份機器可讀的元件規格。規格欄位沿用 PactUI meta：用途、語意、何時用／不用、規則、變體、可調參數、引用的 token、無障礙、響應式、相關元件、範例；另加「每種狀態的 HTML 結構」。 | 每個元件都有 CSS 與規格兩個檔案；規格通過 JSON Schema 驗證；每個變體與狀態都有可以直接貼上的 HTML。 | accepted |
| HK-02 | Kit v1 | P1 | 提供一支檢查器：CSS 不得寫死色彩或尺寸，只能引用 token；規格必須合法；範例 HTML 只使用規格中列出的 class 與元素。 | 刻意放入寫死色碼或未登記 class 時，檢查器會失敗；修正後即通過。 | accepted |
| HK-03 | Kit v1 | P1 | 公開 token 依實際使用保留：只留下 Kit v1 元件 CSS 真正引用、或屬於基礎類別（色彩、字型、圓角、間距、密度、動態）的 token；現行約 350 個語意（React 端 181 個 CSS 變數）中，沒有被引用或只是細分同一用途的定義予以刪除或合併為推導值。 | 檢查器列出每個公開 token 的引用處，沒有引用的 token 會被判定失敗；刪除與合併的對照表寫入 Kit 文件。 | accepted |
| HK-04 | Kit v1 | P1 | 第一批元件以現行 React 的 46 個元件為範圍；Studio 外框需要的元件（Shell、Sidebar、Tabs、Drawer、ListItem、Button、SearchField、Badge 等）最先完成。 | 這 46 個元件都有 HK-01 要求的兩個檔案並通過 HK-02。 | accepted |
| HK-05 | Kit v1 | P1 | `kit/` 內附給 AI 的入口文件（`AGENTS.md`＋`llms.txt`），說明閱讀順序、token 規則與「框架差異由移植負責」的原則。 | 只把 `kit/` 交給一個沒有 Kallopis 背景的 AI，它就能依入口文件找到元件規格與 token。 | accepted |
| ST-01 | Studio v1 | P1 | Catalog 瀏覽：搜尋、分類、每個元件的變體與狀態格、Playground、說明面板（說明／參數／Token／範例）、預覽寬度切換。以 PactUI `apps/catalog` 的程式為基礎改寫。 | 每個 Kit 元件在 Studio 都有頁面；深層連結與重新整理後仍停在同一頁。 | accepted |
| ST-02 | Studio v1 | P1 | Studio 外框本身用 Kit 的 HTML 元件組成（只用很薄的 React 包裝管理狀態），編輯主題時整個網站一起換膚。 | 修改任一公開 token，外框與預覽區同時改變；原始碼中沒有第二套 token 或元件庫。 | accepted |
| ST-03 | Studio v1 | P1 | 線上編輯：可以改主題 token 與元件參數，即時預覽；可逐項重設、列出已改項目；值不合法時標示錯誤，並保留上一個合法值；編輯狀態存在瀏覽器本機。 | 改值後立即反映；重新整理後編輯仍在；輸入不合法值時有錯誤提示，畫面不會壞掉。 | accepted |
| ST-04 | Studio v1 | P1 | 匯入只接受 Kallopis 設計包；格式或版本不符時說明原因，目前的編輯保持不變。 | 匯入合法設計包後畫面更新；匯入損壞的檔案或其他格式時顯示錯誤，原狀態不變。 | accepted（依 CM-03） |
| ST-05 | Studio v1 | P1 | 匯出 zip，內容包含：設計包、`tokens.json`／`tokens.css`、所有元件的 CSS 與規格、離線版 `catalog.html`、`AGENTS.md`／`llms.txt`。 | 解壓後不需網路，即可開啟 catalog.html 並看到目前主題；zip 內的檔案通過 HK-02 檢查器。 | accepted |
| ST-06 | Studio v1 | P1 | 匯出單一離線 HTML（完整 catalog，套用目前主題）。 | 下載的 HTML 在離線狀態開啟時，外觀與 Studio 相同。 | accepted |
| ST-07 | Studio v1 | P1 | 匯出 PDF：v1 以離線 catalog 的列印樣式，透過瀏覽器列印存成 PDF。不需經過列印對話框、直接產生 PDF 檔列為 P2。 | 用列印功能輸出時，每個元件至少占一個完整區塊，不會被切斷或缺少樣式。 | accepted |
| ST-08 | Studio v1 | P1 | 純靜態網站，部署在 GitHub Pages；不需要後端或帳號，所有處理都在瀏覽器中完成。 | 從 Pages 網址可以正常瀏覽、編輯、匯入與匯出；過程中沒有任何資料送往第三方。 | accepted |
| ST-09 | Studio v1 | P1 | Studio 上線後，`tool/reference_site` 與 `react/example` 退出公開網站，Pages workflow 改為發布 `site/`。 | Pages 首頁即為 Studio；舊網站不再出現在部署產物中。 | accepted |
| ST-10 | — | P3 | 拖拉元件組合畫面（prototype 編排）。 | — | deferred |
| ST-11 | — | P3 | 匯入其他設計系統的格式（例如 master-ui、Figma token）。 | — | deferred |
| HK-06 | — | P3 | 將 Kit 發布到 npm。 | — | deferred |

## 設計包格式（CM-03）

一個設計包描述一套主題，檔名 `<id>.kallopis.json`：

```json
{
	"$schema": "https://miudog.github.io/Kallopis/schemas/design-package.v1.json",
	"format": "kallopis.design-package",
	"version": 1,
	"id": "kallopis-light",
	"name": "Kallopis 淺色",
	"description": "",
	"author": "",
	"base": "light",
	"tokens": {
		"color": { "surface": { "$type": "color", "$value": "#ffffff", "$description": "卡片與輸入框底色" } },
		"radius": { "sm": { "$type": "dimension", "$value": { "value": 4, "unit": "px" } } }
	},
	"components": {
		"button": { "paddingX": { "$type": "dimension", "$value": "{space.4}" } }
	}
}
```

- `tokens` 與 `components` 都是 DTCG token 樹；別名用 DTCG 的 `{group.token}` 寫法，元件參數可以引用公開 token。
- `base` 為 `light` 或 `dark`；現行的四種模式中仍有實際使用的，各自轉成獨立的內建設計包。
- 匯入時依序檢查：`format` 與 `version`、JSON Schema、別名能否解析且沒有循環、值的型別。只要有一項失敗就拒絕匯入。
- 省略的 token 依 Kit 的推導規則補齊，所以設計包可以只寫有改動的值。
- CSS 變數名稱由 token 路徑轉成 kebab-case 再加前綴：`color.surface` → `--klp-color-surface`，`components.button.paddingX` → `--klp-button-padding-x`。
- 版本規則：新增欄位可以維持 `version`；改名或刪除欄位要升版，Studio 對舊版提供一次性的升級轉換。

## 範圍

範圍內：`kit/` 的 CSS、規格、token、檢查器與 AI 入口文件；`site/` 的 catalog、編輯器、匯入與匯出；GitHub Pages 發布的切換。

範圍外：畫面組合編輯器、外部格式轉換器、帳號與雲端儲存、各框架移植版的新功能、修改產品 consumer。

## 模組介面

| 提供者 → 使用者 | 內容 | 失敗行為 |
| --- | --- | --- |
| `kit/` → `site/` | 元件 CSS、元件規格、公開 token 定義與推導規則、內建主題 | 建置時規格或 token 不合法就中止建置，不發布有缺漏的網站 |
| `site/` → 使用者 | 設計包、zip、離線 HTML、可列印的 catalog | 匯出失敗時顯示錯誤，不下載內容不完整的檔案 |
| `kit/` → 移植實作（Flutter／React／AI 產出） | 同一份規格與 token | 框架做不到的能力由移植端明確記錄，不得默默改變語意 |

## 限制與既有契約

- `flutter/`、`react/` 與其 CI 閘門已隨舊架構一起移除（使用者決定），不是弱化成假通過。
- PactUI（Apache-2.0）的程式碼可沿用；複製過來的檔案要保留授權標示，並在 repository 中附上 NOTICE。Kallopis 本身維持 MIT。
- `AGENTS.md` 現行寫明「網站直接讀 `docs/design-tokens/` 正式章節」以及 Flutter 是主要使用路徑。本規格接受後，相關段落要改為指向本規格；改寫屬於 PLAN 的工作。
- KLP-0022 的邊界持續有效：產品擁有畫面與流程，本庫不重建宣告式 runtime。Studio 的編輯範圍只到主題與元件參數，不碰畫面結構。
- 品牌維持 Kallopis，CSS 前綴 `klp-`／`--klp-`。

## 修訂：2026-12-12 元件改用 master-ui

使用者決定「初始風格元件先使用 master-co/ui，完全照搬」，並在比較分析後選擇「以 master-ui 為底、Kallopis 只保留設計包與 Studio」。本節優先於上方表格與「設計包格式」中與之衝突的內容：

| ID | 修訂後的需求 | 驗收 |
| --- | --- | --- |
| CM-02 | 視覺來源改為 master-ui（`@master/ui` 2.4.0，MIT）的發行檔，原樣使用；不再抽取舊 React 風格。 | `kit/vendor/master-ui/` 與 npm 發行版逐檔相同（雜湊鎖定，檢查器把關）。 |
| CM-03 | 設計包升為 v2：`tokens` 以 master-ui 的 CSS 變數名稱為鍵、CSS 字串為值；`components` 以規格名稱分組，只能設定規格 `properties` 列出的變數；`base` 為 `moonstone`／`paper`，`scheme` 為 `auto`／`light`／`dark`。不再採 DTCG 物件結構（master-ui 的值大量使用 `light-dark()`、oklch 與多層陰影，轉成 DTCG 會失真）。 | `schemas/design-package.v2.json`；Studio 匯出的設計包可原樣匯回；v1 匯入時回傳版本錯誤。 |
| CM-05 | 內建主題改為 master-ui 的 Moonstone 與 Paper，各有跟隨系統、淺色、深色三個設計包；舊 24 個 v1 設計包退場。 | Studio 主題選單可切換這 6 個設計包。 |
| HK-01、HK-04 | 元件、規格與行為腳本即 master-ui 的 140 個規格與 57 支參考腳本；Kallopis 不另寫元件。 | Studio 每個規格都有頁面且能預覽。 |
| HK-02 | 檢查器改為：vendor 未修改、內建設計包合法、入口文件存在。標記檢查使用 master-ui 自帶的 `check`。 | 改動或多放 vendor 檔案時檢查失敗。 |
| HK-03 | 退場：token 由 master-ui 定義，不再做刪減與 MAPPING。 | — |
| ST-05 | zip 內容改為：master-ui 原樣檔（CSS、規格、行為、授權）、設計包與其主題 CSS、離線 catalog、使用範例、`AGENTS.md`／`llms.txt`。 | zip 內的 master-ui 檔與鎖定雜湊一致；設計包可匯回。 |
| 品牌 | 品牌維持 Kallopis；CSS 前綴改用 master-ui 的命名（無前綴），不再使用 `klp-`。 | — |

## 驗收證據

程式檢查（agent 可判定）：HK-02 檢查器的正反兩種案例都符合預期；Studio 建置成功；以瀏覽器實際操作「改值 → 匯出 zip → 解壓後離線開啟 → 匯入設計包 → 還原」整條流程；Pages 部署後，深層連結與重新整理都能正常載入。

人工接受：Kit 與現行 React 元件並排比對的視覺一致性（CM-02），由使用者判定。

## 待決問題

無。

## 修訂：2026-12-12 公開站台恢復舊版外框

- Pages 根目錄恢復舊版 github.io 的設計，定位為整合多種設計風格的素材頁；之後會再擴充風格。Studio 移到 `studio/`。
- 頁內所有元件預覽改用 master-ui 元件，依各風格的設計包局部換膚。
- 舊站 13 套風格轉為 v2 設計包並保留；預設風格是 Kallopis 暖紙（parchment），master-ui 原生外觀（Moonstone／Paper）是其中一種風格。
- 舊站的色票設計、排版設計與參考文件頁由新版 Studio 取代，站內入口改為導向 Studio 或元件素材庫。
