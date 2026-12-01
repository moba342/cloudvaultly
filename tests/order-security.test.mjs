import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
const url = (source) =>
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const coreUrl = url(
  stripTypeScriptTypes(
    await readFile(new URL("../lib/orders/core.ts", import.meta.url), "utf8"),
    { mode: "transform" },
  ),
);
let source = stripTypeScriptTypes(
  await readFile(new URL("../lib/orders/service.ts", import.meta.url), "utf8"),
  { mode: "transform" },
);
source = source
  .replace(
    'import processorApproval from "../../data/internal/chainerpay-approvals.json";',
    "const processorApproval = { approvalReference: null, variations: {} };",
  )
  .replace('import { products } from "../catalog";', "const products = [];")
  .replace(
    'import { getAvailability, canOrderQuantity } from "../availability";',
    "const getAvailability = () => ({ quantity:null }); const canOrderQuantity = () => false;",
  )
  .replace(
    'import authorization from "../../data/internal/order-authorization.json";',
    "const authorization = { variations: {} };",
  )
  .replace('"./core"', JSON.stringify(coreUrl))
  .replace(
    'import { encryptionKey } from "./repository";',
    "const encryptionKey = () => Buffer.alloc(32, 7);",
  );
const {
  accessCookie,
  guestAccess,
  ownsOrder,
  accessCode,
  readBody,
  errorResponse,
} = await import(url(source));
const { digest } = await import(coreUrl);
const id = "CV-AAAAAAAAAAAAAAAAAAAAAAAA";
const req = () => new Request("https://cloudvaultly.com/api/orders/");
test("guest capabilities are signed, order-specific and private; cookie tampering is rejected", () => {
  const code = accessCode("fixture-key");
  const cookie = accessCookie(req(), id, code);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /Path=\/api\/orders/);
  const request = new Request(req(), {
    headers: { Cookie: cookie.split(";")[0] },
  });
  assert.equal(guestAccess(request)[0].id, id);
  assert.equal(ownsOrder(request, id, digest(code)), true);
  assert.equal(
    ownsOrder(request, "CV-BBBBBBBBBBBBBBBBBBBBBBBB", digest(code)),
    false,
  );
  assert.equal(ownsOrder(request, id, digest("wrong")), false);
  const tampered = new Request(req(), {
    headers: { Cookie: cookie.split(";")[0] + "invalid" },
  });
  assert.deepEqual(guestAccess(tampered), []);
  assert.equal(ownsOrder(tampered, id, digest(code)), false);
  assert.equal(ownsOrder(req(), id, digest(code)), false);
});
test("guest capability cookies remain bounded and idempotent retry codes stay stable", () => {
  let request = req(),
    cookie;
  for (let i = 0; i < 15; i++) {
    cookie = accessCookie(
      request,
      `CV-${i.toString(16).padStart(24, "0").toUpperCase()}`,
      accessCode(String(i)),
    );
    request = new Request(req(), { headers: { Cookie: cookie.split(";")[0] } });
  }
  assert.equal(guestAccess(request).length, 10);
  assert.ok(cookie.length < 4096);
  assert.equal(accessCode("same"), accessCode("same"));
  assert.notEqual(accessCode("same"), accessCode("other"));
});
test("order writes require a same-origin JSON request and enforce a bounded body", async () => {
  const request = (
    body,
    origin = "https://cloudvaultly.com",
    type = "application/json",
  ) =>
    new Request("https://cloudvaultly.com/api/orders/", {
      method: "POST",
      headers: { Origin: origin, "Content-Type": type },
      body,
    });
  assert.deepEqual(await readBody(request('{"ok":true}')), { ok: true });
  await assert.rejects(
    () => readBody(request("{}", "https://attacker.invalid")),
    /Submit this form/,
  );
  await assert.rejects(
    () => readBody(request("{}", "null")),
    /Submit this form/,
  );
  await assert.rejects(
    () => readBody(request("{}", "https://cloudvaultly.com", "text/plain")),
    /Use JSON/,
  );
  await assert.rejects(() => readBody(request("x".repeat(32769))), /too large/);
  await assert.rejects(() => readBody(request("{")), /Invalid JSON/);
});
test("unexpected backend errors never expose customer data, credentials or storage diagnostics", async () => {
  const response = errorResponse(new Error("fixture-secret-and-customer-data"));
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("Cache-Control"), "private, no-store");
  assert.match(response.headers.get("X-Robots-Tag"), /noindex/);
  assert.doesNotMatch(await response.text(), /fixture-secret/);
});

test("Next loopback normalization preserves real same-origin checkout without accepting another host or port", async () => {
  const request = (origin, host = "127.0.0.1:4180") =>
    new Request("http://localhost:4180/api/orders/", {
      method: "POST",
      headers: {
        Origin: origin,
        Host: host,
        "Content-Type": "application/json",
      },
      body: "{}",
    });
  assert.deepEqual(await readBody(request("http://127.0.0.1:4180")), {});
  await assert.rejects(
    () => readBody(request("http://127.0.0.1:4181")),
    /Submit this form/,
  );
  await assert.rejects(
    () => readBody(request("http://localhost:4180")),
    /Submit this form/,
  );
  await assert.rejects(
    () => readBody(request("http://attacker.invalid:4180")),
    /Submit this form/,
  );
  await assert.rejects(
    () => readBody(request("http://localhost:4180", "attacker.invalid:4180")),
    /Submit this form/,
  );
});

test("live gateway cannot accept variations without processor approval records", async () => {
  const previous = {
    enabled: process.env.CHAINERPAY_ENABLED,
    mode: process.env.CHAINERPAY_MODE,
  };
  try {
    process.env.CHAINERPAY_ENABLED = "true";
    process.env.CHAINERPAY_MODE = "live";
    const { processorApproved } = await import(url(source));
    assert.equal(
      processorApproved({
        slug: "aws-vcpu-accounts",
        variation: "fixture",
        quantity: 1,
      }),
      false,
    );
  } finally {
    if (previous.enabled === undefined) delete process.env.CHAINERPAY_ENABLED;
    else process.env.CHAINERPAY_ENABLED = previous.enabled;
    if (previous.mode === undefined) delete process.env.CHAINERPAY_MODE;
    else process.env.CHAINERPAY_MODE = previous.mode;
  }
});
