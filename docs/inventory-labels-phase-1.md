# Inventory Phase 1 — printable labels (prototype)

## Scope
Existing `useAssets` browser-local register is authoritative for this demo. No new storage, backend, purchase-order changes or offboarding actions. New rows get a reference from their generated UUID, avoiding codes currently in the register; old references are retained on edit. Both QR and Code 128 encode the same printable reference, not a URL, personal data or signed token. This intentionally avoids embedding expiring preview hostnames. Native camera-to-portal links and authenticated scan lookup are Phase 2 decisions; printed reference payloads will remain supported. Production needs an organization-scoped unique immutable reference constraint and verified migration.

One label per record, including grouped stocks; individual accountability requires individually registered assets. Grouped quantities are not individually serialized. Invalid legacy references (non-ASCII, duplicates, longer than 24 characters) require custodian review instead of silent replacement. Label is 95 mm wide; test actual-size printing and both scanners with the intended physical printer before rollout.

## Implementation
- Opens a label preview after successful new record save; individual reprint and bulk selection up to 100 records.
- Browser popup contains only the selected label DOM; user explicitly initiates print or save as PDF. Existing demo Activity Logs record print requests, not verified physical printing.
- Offline symbol generation. QR encoder is vendored MIT-licensed upstream qrcode-generator, commit 83b7e8fe3fddd3b0368dbafd6ce56995bd25e3c8, blob 444522524987df3a4e37c2a5150dc5c8a052bd44. Full upstream license included; only lint suppression header added. No package dependency or lockfile changes.
- Code 128 B widths and checksum are implemented locally.

## Validation
Run `node --test tests/inventory-labels.test.mjs`, `npm run lint`, `npx tsc --noEmit`, and `npm run build` from an installed repository. Verify add, cancel, edit, duplicate/invalid legacy references, persistence/reprint, bulk selection, blocked popup, print layout and actual QR/Code 128 decode on phone/scanner. Use synthetic fixtures only. Phase 2 consumes the exact reference, resolves it within authorized inventory scope and handles retired/unknown references. No production security is claimed.
