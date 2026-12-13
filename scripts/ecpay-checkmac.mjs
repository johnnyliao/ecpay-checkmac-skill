// ECPay CheckMacValue (EncryptType=1, SHA256) — see ecpay-integration/SKILL.md
import { createHash } from "node:crypto";

export function ecpayUrlEncode(s) {
  // encodeURIComponent leaves - _ . ! ~ * ( ) unescaped, matching ECPay's
  // .NET-style table for the documented replacements; space -> +, ' -> %27.
  return encodeURIComponent(s).replace(/%20/g, "+").replace(/'/g, "%27");
}

export function checkMacValue(params, hashKey, hashIV) {
  const keys = Object.keys(params)
    .filter((k) => k !== "CheckMacValue")
    .sort((a, b) => a.localeCompare(b, "en"));
  const raw =
    `HashKey=${hashKey}&` +
    keys.map((k) => `${k}=${params[k]}`).join("&") +
    `&HashIV=${hashIV}`;
  const encoded = ecpayUrlEncode(raw).toLowerCase();
  return createHash("sha256").update(encoded).digest("hex").toUpperCase();
}

export function verifyCheckMacValue(params, hashKey, hashIV) {
  if (!params.CheckMacValue) return false;
  return checkMacValue(params, hashKey, hashIV) === String(params.CheckMacValue).toUpperCase();
}

// CLI: node ecpay-checkmac.mjs '<json-params>' <hashKey> <hashIV>
if (import.meta.url === `file://${process.argv[1]}`) {
  const [, , json, hashKey, hashIV] = process.argv;
  if (!json || !hashKey || !hashIV) {
    console.error("Usage: node ecpay-checkmac.mjs '<json-params>' <hashKey> <hashIV>");
    process.exit(2);
  }
  console.log(checkMacValue(JSON.parse(json), hashKey, hashIV));
}
