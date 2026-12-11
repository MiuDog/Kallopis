# Kallopis Kit

Kallopis 的 HTML/CSS 風格元件庫，也是 Kallopis 唯一的視覺標準。不綁定任何框架：直接用 HTML 與 CSS，或把它交給 AI 移植到你的框架。

## 直接使用

```html
<link rel="stylesheet" href="dist/tokens.css">
<link rel="stylesheet" href="dist/kit.css">
<body class="klp-theme">
	<button type="button" class="klp-button klp-button--primary">儲存</button>
</body>
```

換主題：改載入 `dist/themes/<id>.css`，或用 Kallopis Studio 匯出自己的 `tokens.css`。

## 結構

| 路徑 | 內容 |
| --- | --- |
| `tokens/base.tokens.json` | 公開 token 與推導規則（DTCG） |
| `themes/` | 內建設計包 |
| `components/<id>/` | 元件 CSS 與規格 |
| `schemas/` | 設計包與元件規格的 JSON Schema |
| `lib/` | 零相依的解析、驗證與 catalog 產生器（Node 與瀏覽器共用） |
| `scripts/` | 檢查器與建置 |

## 指令

```powershell
node scripts/check.mjs
```

```powershell
node scripts/build.mjs --sync
```

```powershell
npm test
```

`--sync` 會依 CSS 實際引用改寫各規格的 `tokens` 欄位；平常建置不加。

## 字型

Kit 以名稱引用 Noto Sans TC 與 IBM Plex Mono，並附系統字型後備。需要完全一致的字形時，請在你的專案載入這兩套字型（皆為 SIL Open Font License）。

## 與舊版的差異

Kit 由舊 React 套件的預設視覺抽取而來，數值相同；class 改為 BEM 命名，token 名稱依新規則改寫。對照見 [MAPPING.md](MAPPING.md)，各元件的差異寫在規格的 `parity` 欄位。
