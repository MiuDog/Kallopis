# site/：Kallopis 網站（風格素材首頁＋Studio）

規格：[HTML 風格元件庫與線上風格生成器 v1](../spec/html-kit-and-style-studio-v1.md)（ACCEPTED，2026-12-12 修訂：元件改用 master-ui）。

## 目的與範圍

兩個頁面一起建置（Vite multi-page）：

- 首頁 `index.html`：沿用舊版 github.io 的外框，作為整合多種設計風格的素材頁。每套風格以 master-ui 元件呈現畫面預覽、元件類別與全部元件；編輯與匯出導向 Studio。
- Studio `studio/index.html`：只修改風格。左側風格面板調設計參數（`kit/lib/derive.mjs` 推導 token，`kit/lib/rules.mjs` 檢查 R1～R7，不符就拒絕並保留上一個合法狀態），右側舞台依 12 個分組列出全部元件；頂列匯入與匯出設計包。使用（下載元件、套到頁面）在首頁的「使用」，與 Studio 解耦。純靜態，所有處理在瀏覽器完成。

非目標：畫面組合、其他格式匯入、帳號與雲端儲存。

## 擁有路徑與公開介面

```
site/
	index.html                        首頁（外框 HTML 由舊站還原）
	home/
		main.js                         首頁路由、語言與日夜切換、各風格局部換膚、master-ui 預覽
		styles.js                       首頁列出的風格與中英說明（值來自 kit/themes）
		i18n.js                         舊站雙語字典
		layers.css                      層順序：theme, base, site, defaults, components, utilities
		public-site.css、kallopis-v1.css、theme-surfaces.css  舊站外框與風格縮圖樣式（包在 @layer site）
		previews.css                    預覽容器的排版（顏色一律讀 master-ui token）
	public/kallopis-logo.svg
	studio/index.html                 Studio 入口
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
| 首頁網址 `#/`、`#/design[/theme|/export]`、`#/styles/<id>`、`#/styles/<id>/<類別>` | 使用者 | 深層連結與重新整理停在同一頁 |
| Studio 網址 `studio/`、`studio/#/components/<name>`（捲到該元件） | 使用者 | 同上 |
| `studio/?style=<id>` | 首頁的「在 Studio 編輯」 | 載入該內建風格（覆蓋 localStorage 內容），隨即移除參數 |
| localStorage 鍵 `kallopis.studio.v2` | 使用者瀏覽器 | 內容為設計包 v2；無法解析或不合法時捨棄並回到預設主題 |

## 內部責任

- `theme/store` 是唯一狀態擁有者。每次修改先交給 `parsePackage`，合法才採用；不合法時回傳錯誤，套用的仍是上一個合法狀態。套用方式：`<style id="studio-theme">` 寫入 `shared/scoped-theme.js` 產生的 CSS，只作用在 `[data-kp-style="studio"]` 的舞台容器（樣本、元件預覽、token 色塊），重新宣告全部 212 個 token。`toCss` 只用於匯出。
- 外框沿用首頁的 Kallopis 樣式（`home/public-site.css` 的懸浮玻璃頂列、`ref-*` 工作台、`klp-btn`、`mini-tab`），外加 `src/studio.css`（`@layer site`）。外框不隨風格改變（Studio v2 規格 SV-09）；元件變數的修改只套到舞台內的同名元件。
- 日夜模式與首頁相同（`chrome/mode.ts`，預設淺色）。設計包明暗為「跟隨網頁」時舞台跟著切換，固定淺色或深色時舞台不跟。
- 頂列與首頁同樣是「主頁／設計／使用／社群」，Studio 就是「設計」。首頁的「設計」不展開選單，點擊後先到範本選擇頁 `#/design`，選一個風格才以 `studio/?style=<id>` 進入 Studio；首頁所有進 Studio 的入口都先經過這一頁。設計頁是所有風格的瀏覽頁：卡片分整套風格、整個畫面、單一元件、單一屬性四種（類型也是標籤）；瀑布流（依欄寬分欄，卡片以絕對定位依序放進最矮的位置，整個畫面的卡片橫跨兩欄、放在相鄰兩欄中較高者之下）、搜尋、標籤篩選（`styles.js` 的 `TAG_GROUPS`；點進搜尋框才展開，點標籤立即篩選，一律取交集）。整張卡片是進入 Studio 的連結，卡片只有預覽、沒有下方的名稱區；名稱、類型、說明與標籤放在跟隨游標的提示框（優先放在卡片右側、其次左側，不蓋住目前的卡片），滑過或聚焦時卡片邊框高亮。欄數依頁寬決定，桌面最多 6 欄。卡片預覽以至少 300px 的寬度排版、內容更寬就放寬，再以 zoom 等比縮到卡片寬度，完整呈現且寬度對齊。設計頁背景是流動的霧化光源（沿用首頁 Hero 的光暈）加淡點陣，拉開卡片與頁面背景的對比。頁面捲軸套用 Kallopis 樣式（首頁與 Studio 共用 `public-site.css`）。
- `shared/` 放首頁與 Studio 共用的程式：`scoped-theme.js`（設計包轉成只作用在容器的 CSS）、`dropdown.js`／`dropdown.css`（Kallopis 下拉選單，首頁素材庫使用）。
- 預覽：`Stage` 把規格的 `example` 原樣放進頁面，呼叫 master-ui 的 `attach()` 掛上行為，卸載時清除；舞台設 `transform` 讓 fixed 元素留在舞台內。modifier 切換只作用在該 modifier 的 `of` 元素，同一 `exclusive` 群組互斥。
- 首頁的局部換膚：master-ui 的衍生 token 在 `:root` 就已算好，只覆寫單一 token 不會連動，所以每個 `[data-kp-style]` 容器重新宣告全部 212 個 token（基準值＋設計包覆寫），明暗以容器的 `color-scheme` 切換。舊站外框 CSS 包在 `@layer site`，排在 master-ui 的 base 之後、components 之前，外框的元素選擇器不會蓋掉預覽元件。
- 匯出只組裝 kit 已有的檔案：zip 內的 master-ui 檔與鎖定檔逐位元組相同（測試保證）。

## 介面文字規則

- 介面不放使用說明。
- 不自行加入標題、副標題或計數之類的註解文字（例如「顯示全部 60 張卡片」）；只有在需求明確要求時才加。給螢幕閱讀器的狀態文字可以保留，但必須視覺隱藏。

## 測試狀態

`test/store.test.ts`：預設（parchment）、`?style=` 開啟、切換、修改與還原、拒絕不合法值與匯入、保存與損壞回復。`test/export.test.ts`：設計包與主題 CSS、離線 catalog 無外部資源、zip 內容與 vendor 雜湊、匯回還原。首頁沒有自動測試；列印預覽與整體視覺屬 human-pending。
