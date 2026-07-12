import crypto from "node:crypto";

export function hashSecret(value, pepper = "hosx-demo") {
  return crypto.createHash("sha256").update(String(value) + pepper).digest("hex");
}

export function createDemoToken(payload) {
  return Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString("base64url");
}
