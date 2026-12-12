# kit/：Kallopis HTML 風格元件庫

規格：[HTML 風格元件庫與線上風格生成器 v1](../spec/html-kit-and-style-studio-v1.md)（ACCEPTED，2026-12-12 修訂：元件改用 master-ui）。

## 目的與範圍

`kit/` 是 Kallopis 唯一的視覺權威。元件 CSS、主題 token、元件規格與互動行為原樣採用 master-ui（`@master/ui` 2.4.0，MIT）；Kallopis 自己擁有的只有設計包格式、驗證與輸出、檢查器與離線 catalog。

非目標：修改或分支 master-ui、自製元件、npm 發布、外部格式轉換。

## 擁有路徑與公開介面

```
kit/
	AGENTS.md、llms.txt、README.md   給 AI 與人的入口
	vendor/master-ui/                @master/ui 2.4.0 npm 套件，原樣
	vendor/master-ui.lock.json       每個 vendor 檔案的 sha256、套件 integrity
	schemas/design-package.v2.json   設計包 JSON Schema
	themes/*.kallopis.json           內建設計包：master-ui 原生的 moonstone、paper（各有 auto／light／dark），
	                                 以及由舊站 13 套風格轉成 v2 的 parchment（預設）、elevation、swiss-brutal 等
	lib/package.mjs                  設計包解析、驗證、CSS 輸出（零相依，Node 與瀏覽器共用）
	lib/catalog-html.mjs             離線單頁 catalog
	scripts/check.mjs、build.mjs、kit-files.mjs
	test/                            node --test
	dist/                            建置產物，不進版控：themes/*.css、tokens.json、catalog.html
```

| 介面 | 使用者 | 契約 |
| --- | --- | --- |
| `parsePackage(json, context) → {ok, base, scheme, tokens, components} \| {ok:false, errors}` | site、scripts | 驗證順序：JSON → format／version → schema → 未知 token／元件／變數 → 值語法 → `var()` 參照；失敗回傳錯誤清單，不丟例外 |
| `toCss(parsed, context, selector?)` | site、scripts | 先重述 master-ui 的層順序；token 放 `@layer theme`、固定明暗放 `@layer base`、元件變數放 `@layer components` |
| `loadBase(theme.json)`、`loadComponentProperties(contracts)`、`readThemeValues(css)` | site、scripts | 由 master-ui 發行檔建立驗證脈絡；`readThemeValues` 只取 `:root` 且不在 `@media` 等條件內的宣告 |
| `dist/tokens.json` | site | 212 個 token 的型別、Moonstone 與 Paper 值、引用它的元件 |

## 不變量

- `vendor/master-ui/` 與鎖定檔逐檔相同；多、少或改動任何檔案都讓檢查失敗。`.gitattributes` 對該目錄關閉行尾轉換。
- 設計包只能覆寫 master-ui 存在的 token，以及規格 `properties` 列出的元件變數；值不得含 `; { } < >` 或 `!important`，`var()` 只能指向已知變數且不可指向自己。
- 設計包 v1（klp token）不再接受，匯入時回傳明確的版本錯誤。

## 選擇的結構與被否決方案

- 原樣搬入 npm 發行檔，而非 git 原始碼：發行檔含已編譯的純 CSS（`standalone.css`），不需要 Master CSS 建置；原始碼的 `@theme` 需要 Master CSS 才能使用。
- 設計包值改為 CSS 字串，不再用 DTCG 物件：master-ui 的值大量使用 `light-dark()`、`oklch()`、多層陰影與 `var()` 組合，轉成 DTCG 結構會失真；字串可原樣輸出，並以語法檢查擋住注入。
- 元件變數放 `@layer components`：依 master-ui README，這一層的規則一定蓋過 `components.ui`，包含尺寸 modifier 與 `:hover` 等狀態；放在未分層或 `components.ui` 都會有部分情況失效或蓋不過。
- 被否決：保留 Kallopis 自製的 51 個 klp 元件與「禁止寫死數值」規則。master-ui 的元件 CSS 以區域變數承載字面預設值，兩套規則不相容；使用者決定完全採用 master-ui。

## 測試狀態

`test/package.test.mjs`：基準載入、內建主題、輸出 CSS 的層、各種拒絕案例、vendor 被改動或多出檔案時檢查失敗。
