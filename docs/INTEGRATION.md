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
    onVerified: ({ token }) => {
      // create your merchant session
    }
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
});
```

## Backend contract

- `POST /api/ghostkey/challenge`
- `GET /api/ghostkey/status/:challengeId`
- `GET /api/ghostkey/callback`
