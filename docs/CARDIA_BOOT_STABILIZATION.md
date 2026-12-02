# CARDIA initial-boot flash stabilization

Date: 2026-12-02. Production baseline: `0afd2836cf7ea9f91def82566d84e4b5b474ca73`. A small boot guard; no redesign or physiology change.

## Problem and cause
Production `index.html` contains legacy Cardiac Lab / PULSE SPACE markup as source DOM. The v4/v6/v7/v8/v9 scripts at the end of `body` progressively rebuild and relocate that DOM. Prior to final CARDIA assembly, the browser could paint previous intermediate UI. This is a flash of pre-composed content, not a simulated heart or clock error.

## Fix
- The first parsed `html` element declares `cardia-boot-pending`; a short inline head CSS prevents the initial `body > .app` from being displayed **via visibility only**, preserving layout required for ECG canvas/SVG sizes and the native single A/B time engine. The app is inert until ready.
- A stable CARDIA loading status is rendered outside the app. A head boot checker waits for DOMContentLoaded, verifies the intended v7/v8/v9 adapters and single native heart/ECG frame, and reveals CARDIA at the first animation frame. Does not introduce a new physiological loop or animation.
- Missing script/partial initialization: remain on branded screen, show an error and functional reload button; a 12-second fallback handles stalled loads. JavaScript-disabled browsers receive an explanatory message rather than the legacy UI.
- Root is gated to v9, offline v8/v9 previews each to their own target. Deterministic preview builders and committed generated HTML use matching gates.

## Regression and constraints
Tested: pre-initialization state (legacy app not visible); successful app appearance and inert removal; failed v9 loading and recovery affordance; JavaScript-disabled state; normal route, Play/Pause and A/B/HR. Existing exact-head v9, L1–L5, history and responsive browser tests remain release gates. Human observation on very slow networks, CSP-restricted embedded browsers and physical devices is still pending.

## Follow-up roadmap
Approved 2026-12-02: the detailed plan is now tracked in [ROADMAP.md](../ROADMAP.md). This replaces the earlier pending-approval note; it does not approve automatic implementation of new models or clinical release.
