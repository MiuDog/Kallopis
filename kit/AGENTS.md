# Kallopis Kit — 給 AI 的入口

這個資料夾是 Kallopis 的唯一視覺標準。元件、token、行為腳本與規格**原樣**來自 [master-ui](https://ui.master.co)（`@master/ui` 2.4.0，MIT），放在 `vendor/master-ui/`；Kallopis 只在其上加一層「設計包」做主題。

你的任務通常是：用這些元件做畫面，或在某個框架（React、Vue、Flutter……）做出與這裡**外觀一模一樣**的元件。

## 閱讀順序

1. `vendor/master-ui/dist/contracts.json`：140 個元件規格。每個有 `description`、`use`、`instead`（何時改用別的）、`classes`（root、part、modifier 與各自可放的元素）、`states`（由哪個原生或 ARIA 屬性觸發）、`keyboard`、`platform`（原生功能與降級）、`properties`（公開的元件變數）與最小正確範例 `example`。
2. `vendor/master-ui/dist/theme.json`：212 個主題 token。色彩多為 `light-dark(淺, 深)` 的 oklch。
3. `vendor/master-ui/dist/standalone.css`：整套元件與 Moonstone 主題的純 CSS；`dist/themes/paper.css` 是 Paper 主題版。這就是標準答案。
4. `vendor/master-ui/behaviors/`：沒有原生元素的互動（combobox、menu、tabs、tree、toast……）的參考腳本，`attach()` 會找出頁面上所有樣式並掛上。
5. `themes/*.kallopis.json`：內建設計包；`schemas/design-package.v3.json` 是格式。
6. `library/`：從開源 UI 庫復刻的風格配方、元件對照、自補元件與整頁畫面，以及各庫的授權；格式見 `library/README.md`。

## 規則

- **不改 master-ui**：`vendor/master-ui/` 逐檔以 `vendor/master-ui.lock.json` 的雜湊鎖定，任何修改都會讓 `node scripts/check.mjs` 失敗。客製一律寫在設計包。
- **設計包以參數為主（v3）**：`params` 描述主色、輔色（狀態色相微調）、灰階、圓角、字級、邊框粗細（`line.width`，對應 `--contour-width`）與間距（`space.padding`、`space.gap`，推導元件的內距與間隔變數，`deriveComponents`），`lib/derive.mjs` 推導出 token；結果必須在淺色與深色兩種模式都通過 `lib/rules.mjs` 的規則 R1～R7（層級順序、文字對比 ≥ 4.5:1、灰階線性、狀態色相距 ≥ 30° 等），不符的設計包會被拒絕。`brand.darkLightness`、`brand.darkChroma` 決定深色模式的主色。
- **字型（`fonts`）**：內文 `body`、等寬 `mono`、中文 `cjk` 必填，標題 `title`、數字 `figures` 選填；每項寫 `{ "family", "license" }`。只能用 `fonts/catalog.json` 裡的字型（都是 OFL-1.1 或 Apache-2.0），而且要適合用途，這是規則 R8（`lib/fonts.mjs`）。輸出的 CSS 只寫字型名稱（`--font-sans`、`--font-mono`、`--font-family-title`、`--font-family-figures`），不內嵌字型檔；字型檔由 Google Fonts 提供，`fontHref()` 產生載入網址。內建風格一定要有 `fonts`。
- **進階手改只寫差異**：`tokens` 以 master-ui 的 CSS 變數名稱為鍵、CSS 值為字串（例如 `"--color-brand": "oklch(60% .2 280)"`）；`components` 以規格名稱分組，只能設定該規格 `properties` 列出的變數；`base` 選 `moonstone` 或 `paper`；`scheme` 選 `auto`、`light`、`dark`。
- **載入順序**：master-ui 的 CSS 在前，設計包輸出的 CSS 在後。輸出把 token 放進 `@layer theme`、固定明暗放進 `@layer base`、元件變數放進 `@layer components`，依 master-ui 的層規則生效。
- **標記照規格寫**：class 只用規格列出的；狀態用規格 `states` 指定的屬性（`aria-pressed`、`aria-current`、`disabled`……），不要自創狀態 class。
- **框架差異由移植負責**：框架做不到的原生能力（例如 `appearance: base-select`、invoker commands），依規格的 `platform` 欄位做降級並明確記錄。

## 驗證你的成果

- 把你的元件與 `dist/catalog.html` 的同一個範例並排比對（`node scripts/build.mjs` 產生）。
- 修改設計包或 kit 本身後執行 `npm test` 與 `node scripts/check.mjs`。推送前在 repo 根目錄執行 `node check.mjs full`（推送前 hook 也會要求它通過）。
- master-ui 自帶標記檢查器 `vendor/master-ui/check/`（CLI：`vendor/master-ui/bin/master-ui.js check`），可檢查你的標記是否符合規格。
