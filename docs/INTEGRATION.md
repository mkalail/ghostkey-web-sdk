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
