# kit/：Kallopis HTML 風格元件庫

規格：[HTML 風格元件庫與線上風格生成器 v1](../spec/html-kit-and-style-studio-v1.md)（ACCEPTED）。PLAN 狀態：READY，2026-12-11。

## 目的與範圍

`kit/` 是 Kallopis 唯一的視覺權威：公開 token、元件 CSS、元件規格、設計包格式與檢查器，全部是不需建置即可閱讀的純檔案。AI 或任何框架的移植實作只讀這個目錄，就能重現相同視覺。

非目標：框架元件、執行期互動邏輯（開關、焦點移動、鍵盤操作由宿主負責，規格只描述各狀態的 HTML 與 class）、npm 發布（HK-06，P3）、外部格式轉換（ST-11，P3）。

目前階段：Kit v1（0→1）。能力邊界的後續壓力：畫面組合（ST-10）會需要「元件可巢狀的插槽」資訊，所以規格的 `zones` 欄位現在就保留插槽名稱，但 v1 不提供組合器；外部格式匯入（ST-11）只會在 `lib/package.mjs` 之前加一層轉換，不改設計包格式。

## 擁有路徑與公開介面

```
kit/
	AGENTS.md、llms.txt、README.md   給 AI 與人的入口（HK-05）
	MAPPING.md                       舊 token → 新 token 的刪除與合併對照表（HK-03）
	schemas/
		design-package.v1.json         設計包 JSON Schema（CM-03）
		component-contract.v1.json     元件規格 JSON Schema（HK-01）
	tokens/
		base.tokens.json               公開 token 定義（DTCG）與推導規則
	themes/
		kallopis-light.kallopis.json 等 內建設計包
	components/<name>/
		<name>.css                     只引用 --klp-* 的元件樣式
		<name>.contract.json           機器可讀元件規格
	lib/                             零相依 ESM，Node 與瀏覽器共用
		package.mjs                    設計包解析、驗證、別名解析、推導、輸出 CSS
		contract.mjs                   元件規格驗證與範例 HTML 渲染
		catalog-html.mjs               產生離線單頁 catalog（含列印樣式）
	scripts/
		check.mjs                      HK-02／HK-03 檢查器
		build.mjs                      產生 dist/：tokens.css、kit.css、catalog.json、catalog.html
	test/                            node --test
	dist/                            建置產物，不進版控
```

| 介面 | 使用者 | 契約 |
| --- | --- | --- |
| `lib/package.mjs`：`parsePackage(json) → {ok, package} \| {ok:false, errors}`、`resolveTokens(package) → Map<path, value>`、`toCss(resolved) → string` | site、scripts | 驗證順序固定為 format／version → schema → 別名可解析且無循環 → 值型別；任一失敗回傳錯誤清單，不丟例外、不回傳部分結果 |
| `lib/contract.mjs`：`validateContract`、`renderExample(contract, exampleId, params)` | site、scripts | 只做 `{{name}}` 文字替換並跳脫 HTML；不執行腳本 |
| `lib/catalog-html.mjs`：`buildCatalogHtml({css, contracts, packageName})` | site 匯出、`build.mjs` | 回傳完整 HTML 字串，內嵌所有 CSS，無外部請求 |
| `dist/catalog.json` | site | 元件清單、分類、規格內容；由 `build.mjs` 產生 |
| `components/*`、`tokens/*`、`themes/*` | 移植實作、AI | 檔名與欄位依 schema；改名或刪欄位依規格的升版規則 |

## 內部責任與相依方向

```mermaid
flowchart LR
	Schemas[schemas/] --> Lib[lib/]
	Tokens[tokens/base.tokens.json] --> Lib
	Lib --> Scripts[scripts/check、build]
	Themes[themes/] --> Scripts
	Components[components/] --> Scripts
	Scripts --> Dist[dist/]
	Lib --> Site[site/（外部）]
	Dist --> Site
```

- `lib/` 只依賴 `schemas/` 與 `tokens/`；不讀檔案系統（由呼叫端傳入內容），所以 Node 與瀏覽器共用同一份程式，匯入驗證和檢查器不會分岔。
- `scripts/` 負責讀檔與輸出；`components/` 不依賴任何程式。
- 禁止相依：kit 以外的任何目錄。抽取工作只在 K1 一次性讀取舊 React 的 CSS 值，結果寫進 `tokens/`；舊目錄已於 2026-12-11 移除。
- `lib/` 不引入 npm 套件；JSON Schema 驗證用一支只支援本庫 schema 用到的關鍵字的小驗證器（`type`、`required`、`properties`、`additionalProperties`、`enum`、`pattern`、`items`、`$ref`），由 `schemas/` 的正反測試保護。選它而不用 Ajv：瀏覽器與離線 zip 都要用，零相依可以原樣複製進 zip。

## 不變量

- 元件 CSS 中的色彩、尺寸、陰影、時間只能是 `var(--klp-*)`；允許的字面值只有 `0`、`100%`、`auto`、`none`、`inherit`、`currentColor`、`transparent` 與 `calc()` 內的整數倍數。
- 每個公開 token 都必須被某個元件 CSS 引用，或屬於基礎類別（色彩、字型、圓角、間距、密度、動態）；否則檢查失敗。
- 元件 class 一律 `klp-<component>`、`klp-<component>--<variant>`、`klp-<component>__<part>`，狀態用 `is-<state>` 或 ARIA 屬性選擇器；範例 HTML 只能使用規格列出的 class。
- 元件參數（`components.<name>.<param>`）輸出成 `--klp-<name>-<param>`，元件 CSS 只透過它們讀取可調值，預設值是公開 token 的別名。
- 設計包中省略的 token 由 `base.tokens.json` 的推導規則補齊；推導只允許別名與 `lib/package.mjs` 內建的少量色彩函式（混色、透明度），不允許任意運算式。
- 視覺值來自現行預設風格（CM-02）；任何與 React 現行 CSS 的差異寫進該元件規格的 `parity` 欄位並附理由。

## 選擇的結構與被否決方案

- 每個元件一組「CSS＋規格」檔，而不是一份大 CSS：AI 只需取用單一元件，也讓檢查器能逐元件回報。
- 預覽與 Playground 由規格的 `examples`／`states` HTML 模板驅動，不為每個元件手寫預覽程式；新增元件時 Studio 自動出現頁面。被否決：沿用 PactUI `previews.tsx` 每個元件一段 React 預覽，會讓 site 成為第二個視覺來源。
- 元件不附 JS 行為：v1 的權威是外觀；行為差異屬於宿主或框架（定位原則）。規格的 `behavior` 欄位以文字描述鍵盤與 ARIA 要求。
- 內建主題：現行四種模式在 `styles/themes/` 中都還有使用，所以 K1 產生 `kallopis-light`、`kallopis-dark`、`kallopis-ultra-dark`、`kallopis-transparent` 四個設計包。

## 本階段切片

| 順序／ID | 需求 | 允許路徑 | 驗收證據 |
| --- | --- | --- | --- |
| 1 KIT-TOKENS-1 | CM-02、CM-03、HK-03（token 部分） | `kit/schemas/design-package.v1.json`、`kit/tokens/`、`kit/themes/`、`kit/lib/package.mjs`、`kit/MAPPING.md`、`kit/test/package.test.mjs`、`kit/package.json` | 正例：四個內建設計包通過；反例：錯 format、錯 version、未知別名、循環別名、錯值型別各被拒絕；保留的 token 在 light／dark 的值與 React `tokens.css` 對照一致（腳本比對輸出）；MAPPING.md 列出 181 個舊變數的去向 |
| 2 KIT-CHROME-1 | HK-01、HK-02、HK-05、HK-04（第一批） | `kit/schemas/component-contract.v1.json`、`kit/lib/contract.mjs`、`kit/lib/catalog-html.mjs`、`kit/scripts/`、`kit/components/`（第一批）、`kit/AGENTS.md`、`kit/llms.txt`、`kit/README.md`、`kit/test/` 新檔 | 檢查器正反案例（寫死色碼、未登記 class、未引用 token、規格不合法各會失敗）；`dist/catalog.html` 在瀏覽器離線開啟；第一批元件並排截圖交人工比對（human-pending） |
| 3 KIT-COMPONENTS-2 | HK-04（其餘） | `kit/components/`（第二批）、`kit/MAPPING.md` | 全部元件通過檢查器；`catalog.json` 元件數等於清單數；並排截圖 human-pending |
| 4 KIT-THEMES-1（P2，已完成） | CM-05 | `kit/themes/` | 舊 `styles/themes/` 的 12 套主題各產生淺色、深色設計包並通過驗證；一次性轉換腳本不入庫（來源已移除）；Studio 主題選單可切換（site 端驗收） |

第一批（Studio 外框需要）：AppLayout、StatusBar、ModernProductivityLayout（側欄）、Tabs、Drawer、List（含 ListItem）、Button、IconButton、TextField（含搜尋樣式）、Select、Switch、Slider、Badge、Separator、Text、Surface、Card、Frame、Tooltip、Dialog、Alert、ToastRegion。

第二批：Accordion、Avatar、Breadcrumb、Checkbox、ComboBox、DataGrid、EmptyState、FileExplorer、Link、MultiSelect、Pagination、Popover、Progress、RadioGroup、Ribbon、Skeleton、Spinner、SplitButton、Table、TextArea、Tree、TreeGrid、VirtualList、SystemAction、Layout 系列（Row、Column、Pane、Divider、Spacer）、DockLayout、指令選單外觀（Palette、Menu、Popup、Toolbar）。

不納入：ThemeProvider、CommandShortcutHost、ContentHost 等沒有自身外觀的 React 元件；它們的責任由 `tokens.css` 與宿主承擔。規格寫「46 個」，實際清單以上述兩批為準（React 匯出的有外觀元件），K3 完成時 `catalog.json` 的數量即為證據。

## 估算與里程碑

全部是 cold-start 估算，沒有可比的已完成任務；參照規模為 React `styles.css`＋`desktop/styles.css` 約 480 行、`tokens.css` 1408 行。模型沿用 session 設定，工具為本機 Node 24 與內建瀏覽器。

| 切片 | 估算 | 里程碑（累計） | 異常門檻 |
| --- | --- | --- | --- |
| KIT-TOKENS-1 | 15k–30k tokens／60–120 分鐘 | M1 schema＋`package.mjs`＋反例測試通過（10k／45 分）；M2 抽取 token、四個設計包、MAPPING 與比對輸出（25k／110 分） | 40k／150 分，或需要新增色彩函式以外的推導能力 → 回 PLAN |
| KIT-CHROME-1 | 30k–60k／2–4 小時 | M1 規格 schema、檢查器正反案例（15k／60 分）；M2 前 8 個元件＋離線 catalog（35k／150 分）；M3 其餘第一批＋入口文件（55k／230 分） | 80k／300 分 → 回 PLAN |
| KIT-COMPONENTS-2 | 40k–80k／3–5 小時 | 每 10 個元件一個里程碑，以檢查器通過為證據 | 100k／360 分 → 回 PLAN |
| KIT-THEMES-1 | 10k–20k／45–90 分鐘 | M1 轉換腳本與全部主題通過驗證 | 30k／120 分 |

## 測試狀態與受保護路徑

進度：KIT-TOKENS-1、KIT-CHROME-1（實作時併入 KIT-COMPONENTS-2，一次完成 51 個元件，讓檢查器從第一天就能嚴格要求所有公開 token 都被引用，不需要暫時豁免清單）、KIT-THEMES-1 已完成。實作中補進三個 React 在 JS 中計算的值（`color.onBrand`、`opacity.iconWash`、`shadow.relief`）與 11 個浮層、版面尺寸參數，`shadow` 型別因此加入設計包格式。`app-layout` 涵蓋舊 ModernProductivityLayout。`kit/test/` 由 KIT-TOKENS-1 與 KIT-CHROME-1 建立；之後的 worker 不得修改既有測試或放寬檢查器規則來取得通過。`kit/architecture.md`、`kit/schemas/` 在 BUILD 中唯讀，schema 變更回 PLAN。
