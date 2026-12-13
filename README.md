# 綠界 ECPay CheckMacValue 簽章工具（免費 lite 版）

串綠界全方位金流（AioCheckOut）時，最常見的卡關是 CheckMacValue 怎麼算都跟綠界回傳的不一樣。這個 repo 是一個零相依的 Node.js 簽章函式，附官方範例驗證過的測試，專門解決這一件事。

## 用法

```js
import { checkMacValue, verifyCheckMacValue } from "./scripts/ecpay-checkmac.mjs";

const mac = checkMacValue(params, hashKey, hashIV);          // 產生簽章
const ok = verifyCheckMacValue(callbackParams, hashKey, hashIV); // 驗證 ReturnURL 回呼
```

CLI：

```bash
node scripts/ecpay-checkmac.mjs '{"MerchantID":"3002607","TotalAmount":"30000"}' <HashKey> <HashIV>
node tests/run-tests.mjs   # 用綠界官方範例參數驗證，應輸出 ok
```

HashKey / HashIV 只能放在後端，不可寫死在前端或 commit 進 repo。串接前請以綠界開發者文件當下版本為準：https://developers.ecpay.com.tw/

## CheckMacValue 五個常見坑

1. **URL encode 不是 `encodeURIComponent`**：綠界用 .NET 風格編碼，空白轉 `+`，`- _ . ! * ( )` 不編碼。計算順序是參數排除 CheckMacValue 本身、依參數名 A→Z 排序、`&` 串接，前加 `HashKey=...&`、後加 `&HashIV=...`，整串 encode 後轉小寫，SHA256，再轉大寫。
2. **參數值被動過手腳**：送出前被 trim、轉型別、或中文先 encode 過一次，簽章就對不上。驗證回呼要用綠界回傳的原始欄位值，不要先 decode。
3. **拿 ClientBackURL 當付款成功**：那是消費者瀏覽器返回頁，可偽造。入帳依據是 server-to-server 的 ReturnURL，先驗 CheckMacValue、再確認 RtnCode 為 1、金額與訂單一致，才出貨或開通，成功回純文字 `1|OK`。
4. **ReturnURL 會重複通知**：用 MerchantTradeNo 做冪等鍵，已處理過的訂單直接回 `1|OK`，不要重複開通。
5. **MerchantTradeNo 重複、日期格式與時區**：交易編號不可重複；MerchantTradeDate 是 `yyyy/MM/dd HH:mm:ss` 台灣時間；測試與正式環境的端點和金鑰不可混用。

先跑通官方範例再串自己的訂單：範例不通是函式問題，範例通但訂單不通是參數問題。

## 給 AI coding agent 用

`ecpay-checkmac/SKILL.md` 是 Claude Code / Cursor 格式的 skill，放進 `.claude/skills/` 即可讓 agent 在串綠界簽章時自動套用上面的排查清單。

## 完整版

這個 lite 版只處理綠界簽章。完整版「台灣開發技能包」另含藍新、PAYUNi、電子發票、LINE Login / MINI App、台灣賣家稅務門檻，共 6 個 skill 與 4 支測試過的 script：https://epyon0.gumroad.com/l/taiwan-dev-skills

（揭露：完整版是筆者自己做的產品，上面 lite 版本身就能解決 CheckMacValue 的問題。）
