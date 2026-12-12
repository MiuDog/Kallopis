# Studio v2：受規則約束的風格編輯器

| 欄位 | 內容 |
| --- | --- |
| 擁有模組 | `site/` 的 Studio（`studio/`）。參數產生器與規則檢查放在 `kit/lib/`，Studio、首頁與 kit 檢查器共用 |
| 階段 | Iteration（Studio v1 已可瀏覽、編輯、匯出） |
| 目標版本 | Studio v2 |
| 能力藍圖 | v2：分組舞台、屬性面板、參數產生器、規則 R1～R7、設計包 v3。v2.x：陰影層級規則（SV-07）、對比改用 APCA（SV-08） |
| 就緒狀態 | **READY**（2026-12-12 使用者採用全部建議決策） |

## 目標與動機

Studio 不是任意改 CSS 的工具。使用者在舞台上依分組看元件，在側邊調少數幾個設計參數（主色、輔色、灰階的冷暖與對比幅度、圓角、字級），其餘 token 由演算法依參數線性推導。規則保證推導結果不會破壞 master-ui 的層級關係，所以任何人調出來的風格都還是一套可用的設計系統。

## 範圍

- 納入：分組舞台、屬性面板、參數產生器、規則檢查與錯誤呈現、內建風格改以參數表示、設計包 v3、匯入時重新推導與檢查。
- 不納入：拖拉組畫面（ST-10）、匯入其他格式（ST-11）、自訂規則、多人協作。

## 介面與流程

```
┌ 頂列：風格選單 · 明暗 · 規則狀態（全部通過／第幾條不符） · 匯出 ┐
├ 分組列 ─┬──────── 舞台 ─────────────┬─ 屬性面板 ─────────┤
│ 動作     │ 目前分組的全部元件，       │ 主色  色相・彩度      │
│ 表單     │ 依目前風格即時換膚；       │ 輔色  各狀態色相微調  │
│ 導覽     │ 點元件進入單一元件細節     │ 灰階  色相偏移・彩度  │
│ …共 12 組│ （modifier、寬度切換）     │       倍率・對比幅度  │
│          │                            │ 圓角  比例            │
│          │                            │ 字級  比例            │
│          │                            │ ▸ 進階：個別 token    │
└──────────┴────────────────────────────┴──────────────────────┘
```

1. 選一個內建風格（預設：暖紙 parchment），屬性面板顯示該風格的參數。
2. 調參數：產生器重新推導 token，再做規則檢查。全部通過才套用；任一條不符就不套用，參數停在最後一個合法值，面板標出規則編號與差距（例如「R4：text-body 對 surface-base 3.9:1，需 ≥ 4.5:1」）。
3. 「進階」可以改單一 token，一樣要通過規則，不符就拒絕。
4. 匯出的設計包記錄參數與進階手改的差異；匯入時重新推導並檢查規則。

## 規則

「基準」指設計包 `base` 指定的 master-ui 主題（Moonstone 或 Paper）在同一明暗下的現值。順序一律由基準算出、不手寫，master-ui 改版時規則自動跟著改。基準裡兩值不同的配對，推導結果必須保持相同的大小方向；基準裡相等的配對不受限制。

| ID | 規則 | 檢查方式 |
| --- | --- | --- |
| R1 | 表面明度順序與基準相同（surface floating、raised、raised-low、base、inset、tray）。淺色與深色的順序不同：淺色時 inset 比 tray 亮，深色相反 | OKLCH 的 L |
| R2 | 文字層級順序與基準相同：strong > body > muted > disabled | 對 surface-base 的對比值 |
| R3 | 線條強度順序與基準相同：hair、divider、contour、strong | 透明度（alpha） |
| R4 | 最低對比：text-strong、text-body、text-muted、brand-text 對 surface-base 與 surface-raised 各 ≥ 4.5:1，淺深兩種明暗都要通過 | WCAG 2 對比 |
| R5 | 灰階線性：全部中性色由基準值經同一組線性轉換得到，也就是色相偏移 Δh、彩度倍率 k、明度以 surface-base 為中心的對比倍率 s | 產生器保證；進階手改的中性色須落在這組轉換上，誤差 ΔL ≤ 0.5%、ΔH ≤ 2° |
| R6 | 尺寸順序：radius chip ≤ control-sm ≤ control ≤ control-lg ≤ surface；font-size micro < label < caption < meta < secondary < control < body < title；duration press ≤ quick ≤ base | 數值比較 |
| R7 | 顏色可辨識：info、success、warning、danger 兩兩色相差 ≥ 30°；brand 與 warning、danger 的色相差 ≥ 30° | OKLCH 色相差 |

已驗證的事實：Moonstone、Paper 的淺色與深色基準（共四組）都通過 R1～R7。R7 的範圍刻意不包含 brand 與 info、success：master-ui 本身就把 brand 放得很接近它們（Moonstone 的 brand 284° 與 info 262°；Paper 的 brand 155° 與 success 150°）。

## 需求與決策

| ID | 版本 | 優先 | 需求或決策 | 可觀察的驗收 | 狀態 |
| --- | --- | --- | --- | --- | --- |
| SV-01 | v2 | P1 | 舞台依 master-ui 的 12 個分組，一次顯示整組元件；點元件進入單一元件細節（保留 v1 的 modifier 與寬度切換） | 每個分組都有頁面且列出該組全部元件；深層連結與重新整理停在同一頁 | accepted |
| SV-02 | v2 | P1 | 屬性面板常駐側邊，顯示參數，不顯示 212 個 token 清單 | 調任一參數，舞台立即換膚 | accepted |
| SV-03 | v2 | P1 | 產生器把參數推導成全部色彩、圓角、字級、時間 token；同參數必得同結果；放在 `kit/lib/`，Node 與瀏覽器共用。以單位參數（Δh=0、k=1、s=1、比例 1）推導時，結果等於基準值 | 測試：單位參數重現 Moonstone 與 Paper 的基準值；固定參數的輸出有快照測試 | accepted |
| SV-04 | v2 | P1 | 每次變更都檢查 R1～R7。任一條不符就拒絕變更、保留上一個合法狀態，並顯示規則編號與差距（SV-D3） | 測試：每條規則各有一個刻意違反的例子，都被拒絕且狀態不變 | accepted |
| SV-05 | v2 | P1 | 匯入的設計包重新推導並檢查規則；不符時拒絕並列出原因，目前編輯不變 | 匯入違規檔案時顯示錯誤，畫面不變 | accepted |
| SV-06 | v2 | P1 | kit 檢查器對全部內建設計包執行同一套規則 | 任一內建風格違規時 `check.mjs` 失敗 | accepted |
| SV-09 | v2 | P1 | 網頁外框一律維持 Kallopis 設計（暖紙 parchment）：首頁與 Studio 的頂列、側欄、屬性面板、按鈕都不隨所選或編輯中的風格改變，只有舞台與示範區換膚。取代 v1 的 ST-02（外框與預覽一起換膚） | 切換或編輯風格時，舞台外的元素計算樣式不變；舞台內的元件隨風格改變 | accepted |
| SV-D1 | v2 | P1 | 個別 token 的手動修改收進「進階」，仍受 R1～R7 約束 | 進階改值違規時被拒絕；合法時存成設計包的差異 | accepted |
| SV-D2 | v2 | P1 | 「輔色」就是 info、success、warning、danger 四個狀態色：由主色依固定色相間隔推導，只開放各自的色相微調，且受 R7 約束 | 改主色時狀態色跟著變；微調使任兩色相差 < 30° 時被拒絕 | accepted |
| SV-D3 | v2 | P1 | 任何規則不符一律拒絕，沒有「只警告」 | 不存在不符規則卻套用的狀態 | accepted |
| SV-D4 | v2 | P1 | 現有 13 套風格擬合成參數：取最接近原色的參數組（色彩會有些微變化），擬合結果必須通過全部規則；原始的 v2 token 值不再保留 | 13 套風格都以參數表示且通過 `check.mjs`；首頁與 Studio 顯示的是擬合後的結果 | accepted |
| SV-D5 | v2 | P1 | 設計包升為 v3：新增必填的 `params`；`tokens` 只存進階手改的差異；`components` 不變。v2 匯入時回傳版本錯誤，附轉換說明 | `schemas/design-package.v3.json`；Studio 匯出的 v3 原樣匯回後畫面相同；v2 匯入顯示版本錯誤 | accepted |
| SV-07 | v2.x | P2 | 陰影層級規則：flat < raised < lifted < floating < overlay，以模糊半徑與位移比較 | — | deferred |
| SV-08 | v2.x | P3 | 對比改用 APCA | — | deferred |

## 模組介面

| 介面 | 提供者 → 使用者 | 契約 |
| --- | --- | --- |
| `derive(params, base) → tokens` | kit → Studio、首頁、檢查器 | 純函式；單位參數輸出基準值 |
| `checkRules(tokens, base) → violations[]` | kit → Studio、首頁、檢查器 | 每筆違反包含規則編號、涉及的 token、明暗、實際值與門檻；空陣列表示通過 |
| 設計包 v3 | kit schema → Studio 匯入／匯出、首頁 | 見 SV-D5 |

## 限制與既有契約

- 換膚只作用在舞台與示範區（SV-09）：產生器的輸出以容器選擇器局部套用，不寫到 `:root`。
- master-ui 的 vendor 檔維持原樣，產生器只輸出 token 覆寫，不改元件 CSS。
- 首頁（`index.html`）讀的設計包同樣改為 v3，經 `derive` 得到 token 後局部換膚。
- 純靜態，不送出任何資料（沿用 ST-08）。

## 驗收證據

- 程式檢查：kit 的 `derive` 與 `checkRules` 單元測試（單位參數重現基準、每條規則各有一個正反例）；`check.mjs` 對 19 個內建設計包跑規則；Studio store 測試涵蓋拒絕、保留上一個合法狀態、v3 匯入匯出往返、v2 版本錯誤。
- 人工：屬性面板的操作手感與擬合後 13 套風格的外觀屬 human-pending，不做自動評分。
