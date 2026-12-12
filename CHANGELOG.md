# Changelog

## 未發布

- 公開站台（Pages 根目錄）恢復舊版 github.io 的外框：玻璃頂列與 Mega 選單、中英切換、日夜切換、Hero 光暈、風格網格。內部的元件預覽全部改用 master-ui 元件，並依各風格的設計包局部換膚。
- 舊站 13 套風格轉成 v2 設計包（`kit/themes/`），預設風格回到 Kallopis 暖紙（parchment）；master-ui 原生外觀（Moonstone／Paper）成為其中一種風格。
- 新的站內路由：`#/styles/<id>` 風格頁（畫面預覽、元件類別、其他風格）、`#/styles/<id>/<類別>` 元件素材庫；色票設計與排版改由 Studio 承接。
- Studio 移到 `studio/`；`studio/?style=<id>` 直接開啟指定的內建風格。
- 元件、token、行為腳本與規格改為原樣採用 master-ui（`@master/ui` 2.4.0，MIT）：140 個元件、212 個 token，逐檔雜湊鎖定。
- 設計包升為 v2：以 master-ui 的 CSS 變數名稱為鍵、CSS 字串為值；基準可選 Moonstone 或 Paper，明暗可選跟隨系統、淺色、深色。v1 不再接受。
- Studio 重新設計：總覽樣本板、元件頁 modifier 與寬度切換、主題頁淺深色分開編輯、匯出主題 CSS。外框採用 Kallopis 設計（與首頁同一套玻璃頂列、工作台與按鈕），只有舞台隨風格換膚；日夜切換與首頁一致。首頁頂列的「設計」不再展開選單，點擊後先選一個風格作為範本，再進入 Studio。
- 設計頁（`#/design`）是所有風格的瀏覽頁：瀑布流混排整套風格、單一元件與單一屬性（色票、圓角、字級）三種卡片，點卡片即以該風格進入 Studio（元件卡直接開該元件）。頂部單一搜尋框，點進框才展開用途／色調／質感／來源標籤，按「搜尋」套用，標籤一律取交集。
- 風格選單改用 Kallopis 下拉選單（`site/shared/dropdown.js`），首頁素材庫與 Studio 共用，支援分組與完整鍵盤操作。
- 移除 Kallopis 自製的 51 個 klp 元件、132 個 klp token、28 個 v1 設計包、元件規格格式與字型檔。
- 移除 Flutter、React 套件、舊文件網站與舊 token 系統。
