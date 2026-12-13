---
name: ecpay-checkmac
description: 綠界 ECPay CheckMacValue 簽章產生與驗證（EncryptType=1, SHA256）。串 AioCheckOut 或驗證 ReturnURL 回呼、簽章一直不符時使用。
---

# 綠界 CheckMacValue 簽章

## 計算順序

1. 參數排除 `CheckMacValue` 本身，依參數名 A→Z 字典序排序
2. 以 `&` 串接為 `key=value`，前加 `HashKey=...&`、後加 `&HashIV=...`
3. 整串做 .NET 風格 URL encode：空白轉 `+`，`- _ . ! * ( )` 不編碼，`'` 轉 `%27`（不是直接用 `encodeURIComponent` 的結果）
4. 轉小寫 → SHA256 → 轉大寫

可用函式見 repo 的 `scripts/ecpay-checkmac.mjs`（`checkMacValue` / `verifyCheckMacValue`，零相依）。

## 簽章不符時依序排查

1. 先用綠界官方範例參數驗證函式（MerchantID=3002607、官方測試 HashKey/HashIV，期望值 `6C51C9E6...B840`）。範例不通是函式問題；範例通、訂單不通是參數問題。
2. 參數值是否被 trim、轉型別、或中文先 encode 過一次；驗證回呼要用原始欄位值，不要先 decode。
3. 測試與正式環境的端點和金鑰是否混用。
4. MerchantTradeDate 是否為 `yyyy/MM/dd HH:mm:ss` 台灣時間（伺服器 UTC 時最容易錯）。

## 入帳判斷（不要只驗簽章）

- ClientBackURL 可偽造，只能顯示「處理中」，不可當付款成功。
- ReturnURL 先驗 CheckMacValue，再確認 RtnCode 為 1、金額與訂單一致，才出貨或開通；成功回純文字 `1|OK`。
- ReturnURL 會重複通知，用 MerchantTradeNo 做冪等鍵，已處理直接回 `1|OK`。
- HashKey / HashIV 只放後端，不可寫死前端或 commit 進 repo。

官方文件：https://developers.ecpay.com.tw/
