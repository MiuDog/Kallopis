# Changelog

## 未發布

- 元件、token、行為腳本與規格改為原樣採用 master-ui（`@master/ui` 2.4.0，MIT）：140 個元件、212 個 token，逐檔雜湊鎖定。
- 設計包升為 v2：以 master-ui 的 CSS 變數名稱為鍵、CSS 字串為值；基準可選 Moonstone 或 Paper，明暗可選跟隨系統、淺色、深色。v1 不再接受。
- Studio 重新設計：外框本身以 master-ui 建成；首頁即時樣本板、元件頁 modifier 與寬度切換、主題頁淺深色分開編輯、匯出主題 CSS。
- 移除 Kallopis 自製的 51 個 klp 元件、132 個 klp token、28 個 v1 設計包、元件規格格式與字型檔。
- 移除 Flutter、React 套件、舊文件網站與舊 token 系統。
