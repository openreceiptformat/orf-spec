// Verifies receipt.orf against public-key.json. No dependencies: node verify.js
const { readFileSync } = require("node:fs");
const { verify } = require("node:crypto");

// RFC 8785 canonical JSON.
const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value !== null && typeof value === "object") {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
};

const signedBytes = ({ trust, extensions, ...receipt }) => {
  const { ereceipts, ...others } = extensions ?? {};
  return Buffer.from(canonical(Object.keys(others).length ? { ...receipt, extensions: others } : receipt), "utf8");
};

const receipt = JSON.parse(readFileSync(`${__dirname}/receipt.orf`, "utf8"));
const key = JSON.parse(readFileSync(`${__dirname}/public-key.json`, "utf8"));
const ok = verify(null, signedBytes(receipt), key.publicKey, Buffer.from(receipt.trust.signature, "base64"));
console.log(ok ? "verified" : "altered");
process.exitCode = ok ? 0 : 1;
