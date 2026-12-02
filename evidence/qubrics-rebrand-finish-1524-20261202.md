# Qubrics feedback widget rebrand

Source: [issue #1524](https://github.com/qubrics/qubrics/issues/1524), rebrand-finish spec B1–B6 and B10, and rebrand spec A17. Widget baseline `d39e980e`. Positioning and artwork checked against ja-k8s `6133da3b`, `AAA-qubrics/docs/overview.md:3-5,48-67,169-171`, `AAA-qubrics/docs/product-marketing.md:9-22,82-86` and `AAA-qubrics/brand/logos/`. The ticket has no unmet sibling dependency.

## Verification

- The legacy browser test failed before the change on the missing “Powered by Qubrics” link. The Qubrics embed failed before registration and bundling on the missing dialog. A second red test reproduced mixed configuration on existing markup. Registration now happens after shared configuration is installed.
- The compatibility journey uses the built legacy IIFE with the legacy element, trigger, window API and IIFE namespace. It opens, submits, retries a failed delivery, closes and observes both prefixes for all six lifecycle events. The standalone legacy ESM test blocks the Qubrics ESM URL and still opens the widget. A separate browser test loads the new Qubrics IIFE.
- `bun run typecheck`, `bun run test` (13), `bun run build`, `bun run test:e2e` (14 desktop/mobile), `bun audit --audit-level=moderate --ignore GHSA-fc5q-39xc-vjpf`, `npm pack --dry-run` and `git diff --check` passed. Both filename pairs are byte-identical and all four are packaged.
- Played the built bundle in light and dark Chromium, opening, choosing a category, composing, sending and closing with the keyboard. The demo endpoint used a test response. Regenerated the five existing PNG files and GIF from the captured browser states. All three logo files match the canonical assets.
- `git grep -n -i sendmux HEAD -- . ':!bun.lock' ':!evidence' ':!CHANGELOG.md'` is the post-commit brand check. Expected hits are compatibility names, the legacy relay environment variable, sourced filenames or identifiers and their regression tests. Historic entries remain in the changelog.
- Gate 0 was run on the changed public copy with a fresh-reader critique and one polish pass. Exact package names, integration identifiers, category names and the live Email claim were checked against the issue and first-party docs. Code review verified repository standards and the acceptance criteria. Each page should load one widget bundle. Published legacy URLs still serve the original release.

## Release gates

Record the operator's copy approval on issue #1524 before merge. Obtain separate exact approvals to publish `@qubrics/feedback-widget@0.2.0` and deprecate `@sendmux/feedback-widget` with a pointer. The Qubrics package currently returns npm HTTP 404. The legacy package is at `0.1.4` and its unpkg bundle resolves. The first version needs an authenticated npm owner to stage and approve it before Trusted Publishing can be configured. See README's Release section and [npm's staged publishing instructions](https://docs.npmjs.com/staged-publishing/).

After publication, verify the scoped name and version through npm and read the exact Qubrics and compatibility bundle files back from unpkg. Verify the deprecation message through the registry and check that the old pinned URL still resolves.
