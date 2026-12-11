# Kallopis Kit — 給 AI 的入口

這個資料夾是 Kallopis 的唯一視覺標準。你的任務通常是：在某個框架（React、Vue、Flutter、純 HTML……）做出與這裡**外觀一模一樣**的元件。

## 閱讀順序

1. `tokens/base.tokens.json`：所有公開 token（DTCG 格式）。`$value` 是淺色預設，`$extensions["dev.kallopis"].dark` 是深色預設；值為 `{group.token}` 的是別名（推導規則）。
2. `themes/*.kallopis.json`：內建設計包。只寫和基準不同的值；`base` 決定用淺色還是深色預設。
3. `components/<id>/<id>.contract.json`：元件規格。先看 `purpose`、`semantics`、`rules`，再看 `classes`、`examples`、`states`。
4. `components/<id>/<id>.css`：元件樣式。這就是標準答案。
5. 需要整份時：`dist/kit.css`（全部元件）、`dist/tokens.css`（預設主題）、`dist/catalog.json`（全部規格）。`dist/` 由 `node scripts/build.mjs` 產生。

## 規則

- **只用 token**：色彩、尺寸、圓角、陰影、時間一律引用 `--klp-*` 變數或對應的 token 值，不寫死。
- **CSS 變數命名**：token 路徑轉 kebab-case 加前綴。`color.surfaceMuted` → `--klp-color-surface-muted`；元件參數 `components.button.paddingX` → `--klp-button-padding-x`。
- **class 命名**：`klp-<元件>`、`klp-<元件>__<部件>`、`klp-<元件>--<變體>`。狀態用原生屬性或 ARIA（`disabled`、`aria-pressed`、`aria-selected`、`aria-invalid`、`aria-expanded`）；`is-hover`、`is-focus` 只用於靜態展示。
- **hover 與 selected 同色**：都是在底色上疊一層文字色（`opacity.selectionWash`）。
- **框架差異由移植負責**：框架做不到的能力（例如 `appearance: base-select`），在你的實作中明確記錄差異，不要默默改變外觀或語意。
- **行為不在 Kit 內**：Kit 只定義外觀與各狀態的 HTML。鍵盤操作、開關、定位依規格的 `behavior` 與 `a11y` 欄位由你的框架實作。

## 驗證你的成果

- 把你的元件與 `dist/catalog.html` 的同一個範例並排比對。
- 若你修改了 Kit 本身，執行 `node scripts/check.mjs`：CSS 寫死色彩或尺寸、使用未登記的 class、引用不存在的 token、沒有被使用的公開 token，都會讓檢查失敗。

## 不要做的事

- 不要在元件 CSS 重新定義 `--klp-*` 變數；區域變數請用 `--_` 開頭。
- 不要新增規格沒有列出的 class 或變體。
- 不要把 `examples` 中的 inline style（只為展示版面）當成元件樣式。
