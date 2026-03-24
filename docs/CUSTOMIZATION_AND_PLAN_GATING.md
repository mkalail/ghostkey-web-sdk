# Customization and Plan Gating

## Client-side config

Per integration you can customize:

- `audience`
- `minAge`
- `mode` (`age`, `human`, `age+human`)
- copy (`title`, `subtitle`, `buttonText`)
- callbacks (`onVerified`, `onFailed`, `onExpired`, `onError`)

## Server-side policy enforcement

For production, always enforce limits server-side:

- allowed audiences by tenant
- min/max age policy bounds
- feature flags by plan
- verification volume caps and overage policy

Client config should be treated as a request, not trust source.
