// Lists /api/mcp in the official MCP Registry (registry.modelcontextprotocol.io) as server.json describes it.
//
//   node scripts/publish-mcp-registry.mjs <private-key.pem> [--dry-run]
//
// The namespace com.ittsuiworks is proved by HTTP: https://ittsuiworks.com/.well-known/mcp-registry-auth holds the
// public half of an Ed25519 key; the private half stays outside this repository and is never committed. The script
// asks the registry to validate server.json (--dry-run stops there), signs the current time with the key, exchanges
// the signature for a short-lived registry token and publishes. A new listing needs a
// new "version" in server.json: the registry keeps every version it has published.
import { createPrivateKey, sign } from "node:crypto";
import { readFileSync } from "node:fs";

const REGISTRY = "https://registry.modelcontextprotocol.io";
const DOMAIN = "ittsuiworks.com";
const [keyPath, flag] = process.argv.slice(2);
if (!keyPath) {
  console.error("usage: node scripts/publish-mcp-registry.mjs <private-key.pem> [--dry-run]");
  process.exit(2);
}

const server = JSON.parse(readFileSync(new URL("../server.json", import.meta.url), "utf8"));
const key = createPrivateKey(readFileSync(keyPath));

async function call(path, body, token) {
  const res = await fetch(`${REGISTRY}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    console.error(`${path}: ${res.status}`, JSON.stringify(json, null, 2));
    process.exit(1);
  }
  return json;
}

const check = await call("/v0/validate", server);
console.log("validate:", JSON.stringify(check));
if (check.valid !== true) process.exit(1);
if (flag === "--dry-run") process.exit(0);

const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
const signed = sign(null, Buffer.from(timestamp), key).toString("hex");
const { registry_token: token } = await call("/v0/auth/http", { domain: DOMAIN, timestamp, signed_timestamp: signed });
console.log(`signed in for ${DOMAIN}`);

const out = await call("/v0/publish", server, token);
console.log("published:", JSON.stringify(out._meta ?? out, null, 2));
