# Kallopis Kit

Kallopis 的唯一視覺標準：原樣搬入的 [master-ui](https://ui.master.co)，加上一層 Kallopis 設計包。

## 使用

```html
<link rel="stylesheet" href="vendor/master-ui/dist/base.css">
<link rel="stylesheet" href="vendor/master-ui/dist/standalone.css">
<link rel="stylesheet" href="dist/themes/moonstone-dark.css">

<button type="button" class="btn btn-primary">儲存</button>

<script type="module">
	import { attach } from './vendor/master-ui/behaviors/index.js';
	attach();
</script>
```

- 換 Paper 主題：把 `standalone.css` 換成 `vendor/master-ui/dist/themes/paper.css`。
- 自訂主題：在 Studio 編輯後匯出主題 CSS，或手寫一份設計包再建置。

## 結構

| 路徑 | 內容 |
| --- | --- |
| `vendor/master-ui/` | `@master/ui` 2.4.0 npm 套件，原樣、不得修改（MIT） |
| `vendor/master-ui.lock.json` | 上面每個檔案的 sha256 與套件 integrity |
| `schemas/design-package.v3.json` | 設計包格式 |
| `themes/*.kallopis.json` | 內建設計包 |
| `lib/package.mjs` | 設計包解析、驗證、CSS 輸出 |
| `lib/catalog-html.mjs` | 離線單頁 catalog 產生器 |
| `scripts/check.mjs` | 檢查 vendor 未修改、內建設計包合法、入口文件存在 |
| `scripts/build.mjs` | 產生 `dist/`：各主題 CSS、`tokens.json`、`catalog.html` |

## 指令

```powershell
npm test --prefix kit
```

```powershell
node kit/scripts/check.mjs
```

```powershell
node kit/scripts/build.mjs
```

## 升級 master-ui

以新版 npm 發行檔整包取代 `vendor/master-ui/`，重新產生 `vendor/master-ui.lock.json`（每個檔案的 sha256 與新版 integrity），再跑測試。內建設計包或 Studio 若引用了被移除的 token 或變數，檢查會失敗並指出位置。
