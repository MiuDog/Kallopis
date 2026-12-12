# site/：Kallopis 網站（風格素材首頁＋Studio）

規格：[HTML 風格元件庫與線上風格生成器 v1](../spec/html-kit-and-style-studio-v1.md)（ACCEPTED，2026-12-12 修訂：元件改用 master-ui）。

## 目的與範圍

兩個頁面一起建置（Vite multi-page）：

- 首頁 `index.html`：沿用舊版 github.io 的外框，作為整合多種設計風格的素材頁。每套風格以 master-ui 元件呈現畫面預覽、元件類別與全部元件；編輯與匯出導向 Studio。
- Studio `studio/index.html`：只修改風格。左側風格面板調設計參數（`kit/lib/derive.mjs` 推導 token，`kit/lib/rules.mjs` 在淺色與深色兩種模式檢查 R1～R7，`kit/lib/fonts.mjs` 檢查字型 R8，不符就拒絕並保留上一個合法狀態；側欄可換每個用途的字型），右側舞台依 12 個分組列出全部元件；頂列匯入與匯出設計包。使用（下載元件、套到頁面）在首頁的「使用」，與 Studio 解耦。純靜態，所有處理在瀏覽器完成。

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
		masonry.js                      設計頁瀑布流的擺放規則（純函式）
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
| 首頁網址 `#/`、`#/design[/theme|/export]` | 使用者 | 深層連結與重新整理停在同一頁 |
| 舊網址 `#/styles/<id>`、`#/styles/<id>/<類別>` | 舊連結 | 風格頁與素材庫已移除，改以 `studio/?style=<id>` 開啟該風格（不存在的 id 開預設風格） |
| localStorage 鍵 `kallopis-mode`（`light`／`dark`） | 首頁與 Studio | 網頁的日夜狀態，換頁、進出 Studio、按上一頁回來都沿用 |
| Studio 網址 `studio/`、`studio/#/components/<name>`（捲到該元件） | 使用者 | 同上 |
| `studio/?style=<id>` | 首頁的「在 Studio 編輯」 | 載入該內建風格（覆蓋 localStorage 內容），隨即移除參數 |
| localStorage 鍵 `kallopis.studio.v2` | 使用者瀏覽器 | 內容為設計包 v2；無法解析或不合法時捨棄並回到預設主題 |

## 內部責任

- `theme/store` 是唯一狀態擁有者。每次修改先交給 `parsePackage`，合法才採用；不合法時回傳錯誤，套用的仍是上一個合法狀態。套用方式：`<style id="studio-theme">` 寫入 `shared/scoped-theme.js` 產生的 CSS，只作用在 `[data-kp-style="studio"]` 的舞台容器（樣本、元件預覽、token 色塊），重新宣告全部 212 個 token。`toCss` 只用於匯出。
- 外框沿用首頁的 Kallopis 樣式（`home/public-site.css` 的懸浮玻璃頂列、`ref-*` 工作台、`klp-btn`、`mini-tab`），外加 `src/studio.css`（`@layer site`）。外框不隨風格改變（Studio v2 規格 SV-09）；元件變數的修改只套到舞台內的同名元件。
- 日夜模式與首頁相同（`chrome/mode.ts`，預設淺色，存在 localStorage `kallopis-mode` 與首頁共用）。切換語言時只重畫目前頁面，捲動位置不變；換頁才回到頂端。每套風格都有淺色與深色兩組色，舞台一律跟著網頁切換（固定明暗的範本也一樣）。
- 頂列與首頁同樣是「主頁／設計／使用／社群」，Studio 就是「設計」。首頁的「設計」不展開選單，點擊後先到範本選擇頁 `#/design`，選一個風格才以 `studio/?style=<id>` 進入 Studio；首頁所有進 Studio 的入口都先經過這一頁。設計頁是所有風格的瀏覽頁：卡片分整套風格、整個畫面、單一元件、單一屬性四種（類型也是標籤）；瀑布流（依欄寬分欄，擺放規則在 `home/masonry.js` 的 `planMasonry`，有 `test/masonry.test.ts` 量測：卡片高度先對齊 32px 格距，單欄卡依序放進最矮的欄、上方一律緊貼上一張；整個畫面橫跨兩欄，只放在兩欄剛好等高的位置，等不到時先挑一張高度剛好補齊的單欄卡，久等才把較矮欄最後一張拉長最多兩格，單欄卡放完仍等不到時改成一欄寬；跨欄卡之間至少隔欄數張單欄卡且上下錯開，不並排）。每次載入頁面時取一個隨機 seed（`main.js` 的 `FEED_SEED`，同一次瀏覽中切換語言或篩選不會重洗）：(1) 從有專屬畫面的風格中挑約三分之一出整個畫面卡；(2) 單欄卡用 `spreadOrder` 洗牌後逐張挑，相鄰兩張不同種類、與前兩張不同風格，剩最多的種類與風格優先，避免尾端擠成一團；(3) `planMasonry(…, { seed })` 把 W 張大卡的目標位置定在單欄卡平均切成 W+1 段的分段點附近（第 k 張在 seg×(k+0.5)～seg×(k+1.1) 張單欄卡之後隨機一處），放滿目標張數且距上一張至少隔欄數張單欄卡才開始找等高位置，同高的等高位置有好幾個時也用 seed 挑。演算法只用 mulberry32 亂數，同一個 seed 結果固定；測試以 2～6 欄各 500 個 seed 檢查不留白、大卡不重疊不並排、兩張大卡之間至少隔欄數張、頁首到各大卡到頁尾的最長間距不超過平均的 2.75 倍，以及拉長、縮成一欄的比例、搜尋、標籤篩選（`styles.js` 的 `TAG_GROUPS`；點進搜尋框才展開，點標籤立即篩選，一律取交集）。整張卡片是進入 Studio 的連結，卡片只有預覽、沒有下方的名稱區；名稱、類型、說明與標籤放在跟隨游標的提示框（優先放在卡片右側、其次左側，不蓋住目前的卡片），滑過或聚焦時卡片邊框高亮。欄數依頁寬決定，桌面最多 6 欄。卡片預覽以至少 300px 的寬度排版，量出內容實際伸到的最右邊再加上右側留白，以 zoom 等比縮到卡片寬度，左右留白相同、完整呈現不貼邊；預覽在卡片內上下置中。設計頁背景是流動的霧化光源（沿用首頁 Hero 的光暈）加淡點陣，拉開卡片與頁面背景的對比。頁面捲軸套用 Kallopis 樣式（首頁與 Studio 共用 `public-site.css`）。
- `shared/` 放首頁與 Studio 共用的程式：`scoped-theme.js`（設計包轉成只作用在容器的 CSS）、`screens/`（每套風格自己的完整畫面：`screens/styles/<風格 id>.js` 匯出 `{ title, html(lang, ns) }`，旁邊放同名 `.css`；`screens/index.js` 用 `import.meta.glob` 自動收進來，新增風格只要放這兩個檔案。收錄的開源庫風格（`kit/library/styles.json`）沒有自己的檔案時，改用配方 `screen` 欄位指定的用途畫面 `kit/library/screens/<screen>.html`；這兩個檔案不存在時就略過。畫面只用 master-ui 元件與 class、顏色／圓角／陰影／字型只用風格的 token，`test/screens.test.ts` 會檢查；版面以 container query 依畫面寬度切換桌面、平板、手機。設計頁的整個畫面卡與 Studio 的畫面預覽共用，沒有專屬畫面的風格兩邊都不顯示）、`dropdown.js`／`dropdown.css`（Kallopis 下拉選單）。
- Studio 舞台上方是群組分頁（`catalog/Gallery.tsx`，`role="tablist"`）：每個分頁只有圖示（`catalog/GroupIcon.tsx`，取自 Lucide，授權見 `catalog/LICENSE-lucide`），不顯示數字，群組名稱放在 `aria-label` 與 `title`；一次只呈現目前分頁的群組，不再往下依序列出全部群組，可用左右鍵、Home、End 切換；從 `#/components/<name>` 進來時切到該元件的群組。第一個分頁是「畫面預覽」（`catalog/ScreenPreview.tsx`）：原本網站風格頁的畫面預覽原樣搬入，即時套用編輯中的風格，可切換桌面 1280px、平板 820px、手機 390px，畫面比舞台寬時整體等比縮小。修改被規則拒絕時，在畫面右下角跳出提示（`chrome/RuleToast.tsx`，8 秒自動收起，滑過或聚焦時暫停），不佔風格面板。
- 網站的「使用 → 下載 Kit」與它開啟的風格頁、素材庫已移除；主頁的風格卡改為直接以該風格開啟 Studio。
- 預覽：`Stage` 把規格的 `example` 原樣放進頁面，呼叫 master-ui 的 `attach()` 掛上行為，卸載時清除；舞台設 `transform` 讓 fixed 元素留在舞台內。modifier 切換只作用在該 modifier 的 `of` 元素，同一 `exclusive` 群組互斥。
- 首頁的局部換膚：master-ui 的衍生 token 在 `:root` 就已算好，只覆寫單一 token 不會連動，所以每個 `[data-kp-style]` 容器重新宣告全部 212 個 token（基準值＋設計包覆寫），明暗以容器的 `color-scheme` 切換，跟著網頁的日夜即時變化。容器內也宣告該風格的字型（`--font-family-sans` 等，並設 `font-family`），外框維持 Kallopis 自己的字型。字型由 `shared/fonts.js` 在容器捲進畫面附近時才從 Google Fonts 載入（每個字族一份 CSS，只取 400～700 字重；中文字型依 unicode-range 切片，只下載用到的字），同一字族只載一次；Studio 在套用設計包時載入。舊站外框 CSS 包在 `@layer site`，排在 master-ui 的 base 之後、components 之前，外框的元素選擇器不會蓋掉預覽元件。
- 匯出只組裝 kit 已有的檔案：zip 內的 master-ui 檔與鎖定檔逐位元組相同（測試保證）。

## 介面文字規則

- 介面不放使用說明。
- 不自行加入標題、副標題或計數之類的註解文字（例如「顯示全部 60 張卡片」）；只有在需求明確要求時才加。給螢幕閱讀器的狀態文字可以保留，但必須視覺隱藏。

## 效能規則

設計頁有幾百張卡，每張都是真的 master-ui 元件（整個畫面卡更大），任何「每張卡做一次」的排版工作乘上卡數就會卡頓。2026-12-12 的卡頓就是點一次標籤重建全部 434 張卡、逐張「寫了就讀」造成 936 次強制重排。之後的改動都要遵守：

- 篩選、搜尋、切換日夜只挑出要顯示的卡片重新排位置，不重建卡片、不重新 `innerHTML`、不重新掛 master-ui 行為。卡片在 `main.js` 的 `browseCard` 以「語言＋卡片 key」快取；卡片內容只在換語言時重建一次，切回原語言直接沿用。
- 不在迴圈裡交錯讀寫排版（`getBoundingClientRect`、`offsetHeight`、`clientWidth`、`getComputedStyle` 之後又改樣式或 DOM）。要量就整批先寫、再整批讀（`measureCards`），一批卡片不論幾張都只觸發固定幾次排版。
- 量過的結果要快取：卡片在同一欄寬下的縮放與高度只量一次（`masonry.fits`，以欄寬為鍵），欄寬或字型改變才重量；篩選時只量第一次出現的卡片。風格字型是捲到附近才下載的，字型檔載好時（`document.fonts` 的 `loadingdone`，`shared/fonts.js` 的 `onFontsLoaded` 把同一畫格的通知合併）只丟掉用到那些字族的卡片的快取（`masonry.refit`），重量這幾張，不整頁重量；否則卡片沿用備用字型量到的縮放，較寬的字型會讓預覽邊緣被切掉。排版的最後一步只寫位置與高度，不再讀。
- 篩選比對只用 `buildFeed` 預先算好的小寫搜尋文字與標籤集合；標籤旁的張數在目前結果上掃一次算完，不對每個標籤各篩一次全部卡片。
- 位置固定的卡片加上 `is-placed`，以 `content-visibility: auto` 讓畫面外的卡片略過排版與繪製；量測前一定要先拿掉，否則量到的高度是 0。
- 篩選掉、不在頁面上的卡片也要跟著狀態（例如日夜），在放回頁面時補上，不靠全頁 `querySelectorAll`。
- 昂貴的 CSS 效果（`backdrop-filter`、大面積 `filter: blur`、無限動畫）只放在少數固定的外框元素上，不加在每張卡片或卡片內的預覽上。
- 怎麼檢查：`test/design-perf.test.ts` 在 jsdom 裡統計工作量——點標籤、取消、清除時新建卡片 0 張、排版讀取 0 次，首次載入的強制排版不超過 12 次（與卡數無關），並確認標籤張數、交集結果、放回的卡片日夜與換語言的快取都正確。改動設計頁後要跑這個測試；改到量測或卡片建立方式時，在真的瀏覽器用 DevTools Performance 錄一次點標籤，確認主執行緒沒有長於 100ms 的工作。

## 測試狀態

`test/masonry.test.ts`：2～6 欄各 300 組隨機高度實際擺放，檢查上方不留白、跨欄卡等高才插入且不並排、拉長不超過兩格；再以各 500 個 seed 檢查同 seed 結果相同、大卡平均分散、卡片順序不讓同種或同風格相鄰。`test/screens.test.ts`：每套風格都有專屬畫面、中英文結構一致、只用 master-ui class 與風格 token、各風格畫面互不相同。`test/store.test.ts`：預設（parchment）、`?style=` 開啟、切換、修改與還原、拒絕不合法值與匯入、保存與損壞回復。`test/export.test.ts`：設計包與主題 CSS、離線 catalog 無外部資源、zip 內容與 vendor 雜湊、匯回還原。`test/design-perf.test.ts`：設計頁篩選的工作量與快取正確性（見「效能規則」）。首頁其餘部分沒有自動測試；列印預覽與整體視覺屬 human-pending。
