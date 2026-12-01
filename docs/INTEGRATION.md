# Integration Guide

## Copy-paste (script tag)

```html
<script src="https://cdn.ghostkey.id/web/v1/ghostkey-web.global.js"></script>
<div id="ghostkey-button"></div>
<script>
  GhostKey.mountGhostKeyButton("#ghostkey-button", {
    baseUrl: "https://merchant.com/api/ghostkey",
    audience: "gk:merchant:adult",
    minAge: 18,
    mode: "age",
    redirectOnVerified: "/adult/content",
    successMessage: "Verified. Entering site..."
  });
</script>
```

## NPM

```ts
import { mountGhostKeyButton } from "@ghostkey/web";

mountGhostKeyButton("#ghostkey-button", {
  baseUrl: "/api/ghostkey",
  audience: "gk:merchant:signup",
  minAge: 18,
  mode: "age+human",
  redirectOnVerified: "/welcome",
});
```

## Behavior

- Opens branded verification modal with QR/deep link
- Waits for callback status from your backend
- Shows success/failure state in modal
- Can auto-redirect on success via `redirectOnVerified`

## Backend contract

- `POST /api/ghostkey/challenge`
- `GET /api/ghostkey/status/:challengeId`
- `GET /api/ghostkey/callback`

## Protect the merchant action

Host the verifier endpoints on the merchant's origin. The SDK uses the browser's same-origin cookies to retrieve the result. A redirect or a widget callback is a UI event. At the protected server action, verify the receipt with the same merchant secret used by the verifier. Select the audience and policy from server configuration.

```ts
import { verifyMerchantSession } from "@ghostkey/core/server";

await verifyMerchantSession(receipt, {
  secret: Buffer.from(process.env.GHOSTKEY_SESSION_SECRET!, "base64"),
  audience: "gk:merchant:signup",
  policy: "age+human:18",
});
```

Deny the action when verification throws. Keep the signing secret in the merchant backend. Use a distinct random secret per merchant.
