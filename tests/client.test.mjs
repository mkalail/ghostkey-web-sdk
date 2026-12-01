import assert from "node:assert/strict";
import test from "node:test";
import { createGhostKeyClient } from "@ghostkey/core";

test("a missing challenge ends polling on the first response and preserves its ID", async () => {
  let calls = 0;
  const client = createGhostKeyClient({
    fetchImpl: async () => {
      calls++;
      return Response.json({ status: "not_found" }, { status: 404 });
    },
  });
  const result = await client.waitForResult("missing-id", { timeoutMs: 20, intervalMs: 1 });
  assert.equal(calls, 1);
  assert.deepEqual(result, { status: "not_found", challengeId: "missing-id" });
});

test("canceling a pending status request reaches the transport", async () => {
  const controller = new AbortController();
  const client = createGhostKeyClient({
    fetchImpl: (_url, { signal }) => new Promise((_resolve, reject) => {
      assert.ok(signal);
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    }),
  });
  const result = client.waitForResult("pending-id", { signal: controller.signal });
  controller.abort();
  await assert.rejects(result, { name: "AbortError" });
});

test("the published global module entry installs the widget", async () => {
  globalThis.window = {};
  try {
    const api = await import("@ghostkey/web/global");
    assert.equal(typeof api.mountGhostKeyButton, "function");
    assert.equal(window.GhostKey.mountGhostKeyButton, api.mountGhostKeyButton);
  } finally {
    delete globalThis.window;
  }
});

test("a merchant receipt is specific to its audience and requested policy", async () => {
  const { verifyMerchantSession } = await import("@ghostkey/core/server");
  const { SignJWT } = await import("jose");
  const secret = crypto.getRandomValues(new Uint8Array(32));
  const options = { secret, audience: "merchant:checkout", policy: "age:18" };
  const token = await new SignJWT({ policy: options.policy }).setProtectedHeader({ alg: "HS256", typ: "ghostkey-session+jwt" })
    .setIssuer("ghostkey-merchant").setAudience(options.audience).setIssuedAt().setExpirationTime("10m").sign(secret);
  assert.ok((await verifyMerchantSession(token, options)).expiresAt > Date.now() / 1000);
  await assert.rejects(verifyMerchantSession(token, { ...options, policy: "human" }));
  await assert.rejects(verifyMerchantSession(token, { ...options, audience: "merchant:other" }));
});
