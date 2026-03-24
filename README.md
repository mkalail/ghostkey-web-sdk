# GhostKey Web SDK

Standalone SDK for integrating GhostKey verification into any website.

## Packages

- `@ghostkey/core`: typed API client and polling utilities
- `@ghostkey/web`: drop-in browser widget + script-tag global build

## Quick install (npm)

```bash
npm install @ghostkey/web
```

## Quick install (script tag)

```html
<script src="https://cdn.ghostkey.id/web/v1/ghostkey-web.global.js"></script>
<div id="ghostkey-button"></div>
<script>
  GhostKey.mountGhostKeyButton("#ghostkey-button", {
    baseUrl: "/api/ghostkey",
    audience: "gk:merchant:adult",
    minAge: 18,
    redirectOnVerified: "/adult/content",
    successMessage: "Verified. Entering site..."
  });
</script>
```

## Build

```bash
npm install
npm run build
```

## Demo

- `examples/plain-html/index.html`
- `examples/plain-html/content.html`

## Documentation

- `docs/INTEGRATION.md`
- `docs/CUSTOMIZATION_AND_PLAN_GATING.md`
