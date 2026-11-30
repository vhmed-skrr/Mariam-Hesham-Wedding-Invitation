---
name: verify-section
description: Checklist, browser interaction test procedure, and verify-assets audit for a section or release.
---

# Verify Section Skill

## Purpose
Verify that an implemented section (or the full site) satisfies `docs/PRD.md`, `docs/ASSETS.md`, accessibility, performance, and mobile-first UX.

## Inputs It Must Read
- `AGENTS.md`
- `docs/PRD.md`
- `docs/ARCHITECTURE.md`
- `docs/ASSETS.md`
- `docs/DESIGN_TOKENS.md`

## What It May Edit
- Read-only verification. Report results to the user or `docs/PROGRESS.md` (do not edit app code).

## Verification Procedure

### 1. `verify-assets` Audit (MANDATORY)
Run checks across `assets/`, `config/assets.map.js`, and all `html`/`css`/`js` files:
- Every slot in `docs/ASSETS.md` (except optional unmapped slots) exists at the path in `config/assets.map.js`.
- Every image asset matches the exact pixel dimensions and alpha channel requirement in `docs/ASSETS.md` and is WebP-compressed (`.webp`), and audio is `.mp3`.
- **License Gate check**: Zero occurrences of `_private-reference` in `index.html`, `css/`, `js/`, `config/`, or deployable folders, and no files from `_private-reference/` copied into `assets/`.

### 2. Functional & Visual Browser Checks
Serve the site locally (e.g., `npx serve .` or `python -m http.server 8080`) and test at:
- Mobile: `390x844` (with `100dvh` check)
- Desktop: `1280x800`
Verify:
- Zero console errors and zero failed network requests (`404`/`403`).
- Section-specific PRD acceptance criteria (`AC-*`) pass (e.g., seal click, scratch auto-reveal, verse card scroll rise, `?now=` countdown & `.ics` download, map iframe & directions link, gallery swipe/arrows/`01 / 04` counter).
- `?skip=1` bypasses the gate cleanly.

### 3. Accessibility & Motion Checks
- Keyboard navigation (`Tab`, `Enter`, `Space`, Arrow keys in gallery) works with visible `:focus-visible` outlines.
- Countdown uses `role="timer"` without chatty `aria-live`.
- `prefers-reduced-motion: reduce` disables continuous sways and reveals content cleanly without broken opacity/transform states.

### 4. `verify-no-persistence` Audit (MANDATORY)
- Static grep across `index.html`, `css/`, `js/`, and `config/` for `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, `caches`, `serviceWorker` must return zero reads/writes (only one-time legacy `removeItem("invite_pass_v1")` cleanup on load is allowed).
- Runtime check after completing a full journey: `localStorage.length === 0`, `sessionStorage.length === 0`, `document.cookie === ""` (excluding third-party iframe cookies), `(await indexedDB.databases()).length === 0`, `(await caches.keys()).length === 0`, `(await navigator.serviceWorker.getRegistrations()).length === 0`.

## Output Format
- Structured `PASS` / `FAIL` report per check (`verify-assets`, Mobile `390x844`, Desktop `1280x800`, A11y, Motion, Console).
- Actionable defect list if any check fails.
