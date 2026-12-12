# 開源 UI 庫的風格與元件（kit/library）

這個資料夾把現成開源 UI 庫的風格與元件整理成 Kallopis 自己的格式，放進「設計」頁與 Studio，也作為之後換架構、用 AI／演算法生成畫面時的資料來源。整體規劃見根目錄的 [ROADMAP.md](../../ROADMAP.md)。

## 檔案

| 檔案 | 內容 | 產生方式 |
| --- | --- | --- |
| `sources.json` | 調查過的開源庫：網址、套件、版本、授權、版權聲明、能否復刻（`verdict`）與進度（`status`） | 手動維護 |
| `styles.json` | 風格配方：每套風格從來源庫取得的原始值 | 手動維護 |
| `components.json` | 各庫元件對應到 master-ui 元件（`exact`、`partial`、`none`） | 手動維護 |
| `components/<name>.json`、`.css` | master-ui 沒有、由 Kallopis 補上的元件描述與樣式 | 手動維護 |
| `screens/<id>.html` | 每種用途的整頁畫面 | `scripts/build-screens.mjs` |
| `catalog.json` | 全部元件（master-ui 加自補）與各庫的對應名稱、待復刻清單 | `scripts/build-components.mjs` |
| `NOTICE.md` | 每個用到的庫的版權聲明與授權 | `scripts/build-notice.mjs` |
| `../themes/<id>.kallopis.json` | 由配方產生的設計包 v3 | `scripts/build-styles.mjs` |
| `schemas/*.v1.json` | 上面各檔的 JSON Schema | 手動維護 |

改了 `sources.json`、`styles.json`、`components.json` 或 `components/` 之後，依序執行：

```sh
node kit/library/scripts/build-styles.mjs
node kit/library/scripts/build-screens.mjs
node kit/library/scripts/build-components.mjs
node kit/library/scripts/build-notice.mjs
cd kit && npm test
```

每支腳本加 `--check` 只比對不寫檔；`kit/test/library.test.mjs` 會跑這些檢查，產物與來源不一致就失敗。

## 授權政策

只復刻授權允許複製、修改、再散布與商用的庫：MIT、Apache-2.0、BSD-2-Clause、BSD-3-Clause、ISC、MPL-2.0、CC0-1.0、Unlicense、0BSD（`sources.json` 的 `policy.allowed`）。其他授權、商業授權、只限特定用途或沒有授權的庫標為 `excluded`，在 `notes` 寫原因，不收任何值。

每套風格與每個元件都帶來源：設計包的 `author` 與 `description` 寫明復刻自哪個庫與授權，配方的 `source` 記錄庫、版本與取得方式；元件描述的 `source.basedOn` 記錄參考的庫與元件名稱。用到的庫都列在 `NOTICE.md`。

同樣的政策決定哪些資料之後能拿去訓練模型：只有 `verdict` 為 `allowed` 的來源可以。

## 風格配方（styles.json）

```json
{
	"id": "classic-blue",
	"source": { "library": "bootstrap", "version": "5.3.9", "method": "extracted", "files": ["dist/css/bootstrap.css"] },
	"name": { "en": "Classic Blue", "zh-Hant": "經典藍" },
	"base": "paper",
	"scheme": "auto",
	"from": { "primary": "#0d6efd", "text": "#212529", "info": "#0dcaf0", "success": "#198754", "warning": "#ffc107", "danger": "#dc3545", "radiusPx": 6, "bodyPx": 16 },
	"use": ["general", "admin"],
	"screen": "general"
}
```

- `source.method`：`extracted` 是從套件檔案讀出的值，`documented` 是依官方文件的預設值。
- `from` 只放來源庫的原始值；顏色可寫 hex、`rgb()` 或 `oklch()`。`surface`、`ink` 選填。
- `fonts` 必填：`body`、`mono`、`cjk` 與選填的 `title`、`figures` 各寫一個字族名稱（必須在 `kit/fonts/catalog.json` 裡），`note` 記字型從哪來：來源庫指定或推薦的字型若是開放授權就照用，若是商用或系統字型，改用最接近的開放字型並寫明原本是什麼。
- `dark`／`light` 選填：`scheme` 是來源文件記載的模式，另一種模式若來源庫有官方主題，就把它的 `surface`、`primary` 寫在這裡；沒有就由參數推導。
- `tokens` 選填，用來補參數表達不了的差異，鍵為 master-ui 的 CSS 變數。
- `family` 選填，把同一個庫的多套主題歸成一組（例如 daisyUI 的 35 套）。
- `name` 用描述性的名字，不用來源庫的名稱或商標；來源與授權由 `source` 記錄，設計包的 `description` 與 `author` 寫「靈感來自 某庫（授權）」。
- `use` 是適合的用途，第一個決定 `screen`。

`build-styles.mjs` 把 `from` 換算成設計包 v3 的 `params`：主色直接取色相、彩度、明度；狀態色記成相對 Kallopis 基準的色相差；文字色決定灰階的色相與彩度；`radiusPx` 除以基準控制項圓角得到 `radius.scale`；`bodyPx` 除以 14 得到 `type.scale`。有另一種模式的官方值時，也一起擬合（灰階的淺色與深色明度位移、`brand.darkLightness`、`brand.darkChroma`）；所有設計包都輸出 `scheme: "auto"`，跟著網頁切換淺色與深色。`fonts` 依字型目錄補上授權。產生的設計包必須在兩種模式都通過 `lib/rules.mjs` 的 R1～R7，字型通過 R8；不通過時腳本做最小修正（縮小灰階位移、把相撞的狀態色相移開），並印出改了什麼。

## 整頁畫面（screens/）

每種用途一個畫面，只由 master-ui 元件規格的範例與版面元件（`shell`、`page`、`auto-grid`）組成。套上某一套風格的設計包時，畫面裡的元件、字型與顏色全部來自那一套風格。

| id | 用途 | 主要元件 |
| --- | --- | --- |
| `analytics` | 數據分析 | stat、meter、chart、breakdown、table、heatmap、sparkline |
| `finance` | 金融看盤 | stat、odometer、chart、table、price、uptime |
| `admin` | 後台管理 | breadcrumb、toolbar、input、table、pagination、alert |
| `dev-tools` | 開發工具 | tree、tabs、snippet、code、trace、timeline、kbd |
| `editorial` | 內容編輯 | figure、quote、toc、citation、revision |
| `media` | 影音娛樂 | navbar、player、waveform、carousel、card |
| `creative` | 創作工具 | tree、toolbar、window、swatch、gradient、slider、segmented |
| `workbench` | 工作台 | tabs、kanban、thread、checklist |
| `health` | 醫療 | stat、gauge、schedule、data-list、banner |
| `general` | 一般應用 | navbar、heading、card、input、select、switch、empty |

## 元件描述（components/<name>.json）

與 master-ui `contracts.json` 用同一套欄位，讓同一個讀取器能處理兩者：

- `classes`：root、part、modifier；`of` 指向所屬的 class，`exclusive` 把互斥的 modifier 分組，`element` 是可用的 HTML 元素。
- `states`：由哪個原生或 ARIA 屬性觸發，不自創狀態 class。
- `properties`：公開的元件變數與預設值，設計包可在 `components` 下覆寫。
- `keyboard`、`example`、`script`（`none` 或行為腳本路徑）、`stylesheet`。
- `source`：`method`（`rewritten` 依來源的結構與行為重寫；`extracted` 直接取自來源）、`license`、`basedOn`（參考的庫與元件名稱，名稱與 `components.json` 一致）。

樣式放在 `@layer components.library`，只用 master-ui 的 token，所以會跟著設計包變化。

`catalog.json` 把每個元件（`origin` 為 `master-ui` 或 `kallopis`）連到各庫的對應名稱（`equivalents`），`queued` 列出還沒有對應的元件。這份目錄是之後元件解耦與生成模型找元件的入口。
