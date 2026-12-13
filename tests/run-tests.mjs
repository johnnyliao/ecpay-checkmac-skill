// Run: node tests/run-tests.mjs
import assert from "node:assert/strict";
import { checkMacValue, verifyCheckMacValue } from "../scripts/ecpay-checkmac.mjs";

// ECPay official example vector (developers.ecpay.com.tw/2902)
const params = {
  TradeDesc: "促銷方案",
  PaymentType: "aio",
  MerchantTradeDate: "2023/03/12 15:30:23",
  MerchantTradeNo: "ecpay20230312153023",
  MerchantID: "3002607",
  ReturnURL: "https://www.ecpay.com.tw/receive.php",
  ItemName: "Apple iphone 15",
  TotalAmount: "30000",
  ChoosePayment: "ALL",
  EncryptType: "1",
};
const mac = checkMacValue(params, "pwFHCqoQZGmho4w6", "EkRm7iFT261dpevs");
assert.equal(mac, "6C51C9E6888DE861FD62FB1DD17029FC742634498FD813DC43D4243B5685B840");
assert.equal(verifyCheckMacValue({ ...params, CheckMacValue: mac }, "pwFHCqoQZGmho4w6", "EkRm7iFT261dpevs"), true);
assert.equal(verifyCheckMacValue({ ...params, TotalAmount: "1", CheckMacValue: mac }, "pwFHCqoQZGmho4w6", "EkRm7iFT261dpevs"), false);
console.log("ok - ecpay official CheckMacValue vector");
