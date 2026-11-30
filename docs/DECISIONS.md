# Architecture Decision Records (DECISIONS.md)

Append-only log of non-trivial architectural and product decisions.

---

## ADR-001: v1 Scope Excludes RSVP, Backend, Database, Multi-Page, and CMS
- **Date**: 2026-11-28
- **Decision**: v1 is strictly a static single-page invitation (Gate + 5 Sections + Footer). RSVP form, backend APIs, database persistence, multi-page routing, and CMS are explicitly out of scope.
- **Alternatives**: Include a client-side RSVP form posting to a third-party webhook/form service (as seen in the reference's Section 6).
- **Reason**: Owner spec defines v1 as a reusable static invitation without backend dependencies; keeping v1 static simplifies hosting, privacy, and maintenance.

## ADR-002: Zero-Build Vanilla ES Modules + Locally Vendored GSAP
- **Date**: 2026-11-28
- **Decision**: Use `index.html`, `/css`, `/js` (native ES modules), and `/config` with no bundler/transpiler. Vendor GSAP + ScrollTrigger at an exact pinned version under `/vendor/gsap/`.
- **Alternatives**: Vite/React build pipeline or CDN-hosted GSAP.
- **Reason**: Beginner-friendly workflow with zero build tooling, deterministic offline/local behavior, and no external CDN runtime dependency for core animations.

## ADR-003: Single-Source Config and Asset Slot Map
- **Date**: 2026-11-28
- **Decision**: Centralize all copy/dates/URLs in `config/invitation.config.js` and all asset file paths in `config/assets.map.js`. Sections consume slot names only.
- **Alternatives**: Hardcoding content in HTML or per-section JS files.
- **Reason**: Makes the template immediately reusable for different couples and allows swapping placeholder assets for final assets with zero code changes.

## ADR-004: Mobile-First 100dvh Gate & Stage Framing
- **Date**: 2026-11-28
- **Decision**: Render the Envelope Gate at `100dvh` with safe-area insets on all viewports (unless `?skip=1`), and frame desktop views around a centered `440px` stage on `#fffdfb`.
- **Alternatives**: Hiding the gate on desktop (`>980px`) and using a fixed `850px` height like the reference.
- **Reason**: Guests primarily open from WhatsApp on varying phone heights (`100dvh` prevents bottom peek/clipping), and desktop reviewers should still experience the full gate interaction.

## ADR-005: License Gate Status (Pending Owner Input)
- **Date**: 2026-11-28
- **Decision**: Pending owner's answer to Option A ("I have rights to the provided pack") vs. Option B (keep pack in `_private-reference/`, use original generated/placeholder assets in `/assets/`).
- **Alternatives**: N/A — governed by hard license gate rule.
- **Reason**: Ensures zero unlicensed reference assets are ever committed to deployable folders.

## ADR-006: Original SVG-to-WebP Stand-In Assets & Audio/Scroll Modules in Phase 1
- **Date**: 2026-11-29
- **Decision**: Because the License Gate is still pending, generated original champagne-paper and wax-seal SVG-to-WebP stand-ins in `assets/` at exact `docs/ASSETS.md` pixel dimensions and alpha channels, plus a minimal valid `song.mp3` placeholder. Split scroll-reveal and audio management into `js/scroll.js` and `js/audio.js` alongside `js/utils/dom.js` and `js/utils/motion.js`.
- **Alternatives**: Deferring asset generation or keeping audio/scroll inline in `js/main.js`.
- **Reason**: Allows `verify-assets`, hero preloading, and `<audio>` playback to run end-to-end with zero 404s or console errors while keeping `js/main.js` focused on bootstrap and query-param routing.

## ADR-007: Quran 30:21 Uthmani Text Verified Against Quran.com API
- **Date**: 2026-11-29
- **Decision**: Replaced the initial sample verse string in `config/invitation.config.js` with the exact Uthmani Mushaf text (`text_uthmani`) for Surat Ar-Rum `30:21` (`verse_id: 3430`) retrieved from `https://api.quran.com/api/v4/quran/verses/uthmani?verse_key=30:21`, including full diacritics and pause mark (`ۚ`).
- **Alternatives**: Keeping simplified Unicode Arabic without Uthmani small-alif/maddah marks.
- **Reason**: Ensures authentic Mushaf orthography in `Amiri Quran` and avoids transcription errors.

## ADR-008: Drift-Free Countdown Scheduling, ?now= Offset, and Dual Calendar Actions
- **Date**: 2026-11-29
- **Decision**: Compute remaining countdown time from `Date.now() + clockOffsetMs` (where `clockOffsetMs` is derived from `?now=<ISO>` at bootstrap), schedule each tick via recursive `setTimeout` aligned to the next whole-second boundary (`1000 - (nowMs % 1000) + 16`), resync immediately on `visibilitychange`, and provide both a client-side `.ics` download (`Blob`) and a Google Calendar web link.
- **Alternatives**: Using `setInterval(..., 1000)` or `.ics`-only download.
- **Reason**: Eliminates timer drift and background-tab desync while ensuring seamless calendar saving across iOS Safari, Android Chrome, and desktop browsers.

## ADR-009: Stacked-Polaroid Gallery with Pan-Y Scroll Preservation & Neighbor Preload
- **Date**: 2026-11-29
- **Decision**: Implemented Section 5 as a GSAP-animated stacked-polaroid carousel (`css/gallery.css`, `js/sections/gallery.js`) using `touch-action: pan-y` and an axis-lock gesture threshold (`|dx| > 10` and `|dx| > |dy|`) so horizontal swipes never block vertical page scrolling, while preloading only the immediate previous/next neighbor slots via `preloadAssetSlots()`.
- **Alternatives**: CSS scroll-snap horizontal strip or preloading all album photos upfront.
- **Reason**: Matches the luxury stacked-card aesthetic, keeps initial page weight low, and guarantees smooth touch interaction on mobile browsers.

## ADR-010: Phase 5 QA P0/P1 Fixes — Gate Lock, Hero Florals, Verse Clip, Venue Fallback Accessibility
- **Date**: 2026-11-29
- **Decision**: Applied `is-gate-locked` class to both `<html>` and `<body>` (with `overflow: hidden; height: 100dvh; touch-action: none; overscroll-behavior: none`) so that wheel events on `<html>` cannot scroll `<main>` behind the overlay. Pulled hero floral `max-width` values inward (shrunk by ~12–18px each) to prevent overlap with the centered text card at narrow widths. Increased `verse-card` bottom padding from `var(--space-lg)` to `116px` so the Surah reference line sits above the envelope front pocket layer. Marked `#venue-fallback` as `aria-hidden="true" inert` in HTML so the duplicate map fallback card and its "GET DIRECTIONS" link are hidden from both screen readers and the tab order while the iframe loads normally.
- **Alternatives**: CSS `pointer-events: none` only; keeping florals at original sizes; keeping fallback visible always.
- **Reason**: Each fix targets a confirmed QA P1 (or P2) defect with the most targeted, low-risk change possible, without altering the visual composition at standard widths.

## ADR-011: Wedding Venue Changed to Lumira Hall (Nasr City, Cairo)
- **Date**: 2026-11-29
- **Decision**: Updated `venue` in `config/invitation.config.js` (and schema example in `docs/ARCHITECTURE.md`) to **Lumira Hall**, `Masaken Al Mohandesin, Nasr City, Cairo, Egypt`, using exact coordinates `30.08104,31.34933` for `mapEmbedQuery` and `directionsQuery`.
- **Source & Derivation**: Resolved from the owner's Google Maps link (`https://maps.app.goo.gl/478HaH1gGQuPiANU7`), Plus Code `38JX+CP8` (full code `8G2H38JX+CP8`), decoded to approximate coordinates `30.08104, 31.34933`.
- **Reason**: Coordinates keep both the embedded Google Maps pin and the "GET DIRECTIONS" destination locked to the exact hall location.

## ADR-012: Real Gallery Album Photos — Originals Archived & Resize-Only WebP Policy
- **Date**: 2026-11-29
- **Decision**: Archived untouched owner photos under `_originals/album/` (added `_originals/` to `.gitignore`), generated EXIF-stripped WebP copies (`<= 1600px` long side, quality `85`, no upscaling or appearance edits) at `assets/album-1..4.webp`, and kept `object-fit: cover` inside the existing `640 / 1000` frame with per-image `objectPosition` values stored in `config/invitation.config.js` (`gallery.items`).
- **Alternatives**: Cropping/editing the image files themselves or switching to `object-fit: contain` / changing the frame aspect ratio without owner approval.
- **Reason**: Preserves original photography, protects privacy by stripping EXIF metadata, and avoids layout/CSS changes while keeping faces centered.

## ADR-013: Wedding Date Updated to Sunday, 12 December 2027 (+02:00)
- **Date**: 2026-11-29
- **Decision**: Updated `event.isoDateTime` to `"2027-12-12T18:00:00+02:00"` and `event.endIsoDateTime` to `"2027-12-13T00:00:00+02:00"` in `config/invitation.config.js` (matching the existing `18:00:00` time in `isoDateTime`), while keeping `monthDisplay: "December"`, `dayDisplay: "12"`, `yearDisplay: "2027"`, `dateReveal.tiles`, and `countdown.dateLabel: "DECEMBER 12, 2027"` consistent.
- **Timezone Note**: Explicit `+02:00` offset used because Egypt has no Daylight Saving Time in December (Cairo winter = UTC+02:00). Weekday verified as `Sunday` via `Date.toLocaleDateString` (`Africa/Cairo`).

## ADR-014: Wedding Date Updated to Saturday, 12 December 2026 (+02:00)
- **Date**: 2026-11-29
- **Decision**: Updated `event.isoDateTime` to `"2026-12-12T18:00:00+02:00"`, `event.endIsoDateTime` to `"2026-12-13T00:00:00+02:00"`, `event.yearDisplay` to `"2026"`, `dateReveal.tiles[2].value` to `"2026"`, and `countdown.dateLabel` to `"DECEMBER 12, 2026"` in `config/invitation.config.js`, keeping the existing `18:00:00` ISO time and `timeDisplay`.
- **Timezone Note**: Explicit `+02:00` offset used (Egypt's DST has already ended by December; Cairo winter = UTC+02:00). Weekday verified as `Saturday` via `Date.toLocaleDateString` (`Africa/Cairo`).

## ADR-015: First-Visit Pacing Lock via `max-height` + `overflow: clip`
- **Date**: 2026-11-30
- **Decision**: Implemented first-visit section pacing (`js/pacing.js`) by limiting `#invitation-stage` height (`max-height` + `overflow: clip`) to the bottom of the currently unlocked step, extending it as each dwell timer (`performance.now()` + `requestAnimationFrame`, paused when `document.hidden`) or scratch-card gate completes, and calling `ScrollTrigger.refresh()`.
- **Why**: Unlike wheel/touch `preventDefault()` or `scrollTo()` locking, `max-height` + `overflow: clip` avoids scroll hijacking, eliminates iOS touch/momentum jitter, preserves free upward scrolling and native scrolling inside tall sections, and does not create a nested scroll container. A 60-second inactivity safety net, `try/catch` fail-open wrappers, and `localStorage` (`invite_pass_v1`) guard ensure a guest is never trapped.

## ADR-016: Paused Entrance Timelines & Inner-Wrapper Section Exits
- **Date**: 2026-11-30
- **Decision**: Implemented `registerSectionEntrance`, `registerParallax`, and `registerSectionExit` in `js/scroll.js` using shared `--effect-*` tokens (`tokens.css`). Entrance timelines are created paused and played once when the section enters view; scroll-linked exits (`opacity`/`scale`/`translateY`) target each previous section's inner content wrapper (`.hero-content`, `#date-reveal-block`, `#verse-block`, `.countdown-card`, `.venue-container`, `.gallery-stage`) rather than `<section>`.
- **Why**: Animating `<section>` directly with `transform` creates a new stacking context that can trap `.section-divider` (`z-index: 5`) shadows underneath; targeting the inner wrapper preserves clean sheet-over-sheet divider shadows while keeping `transform`/`opacity`-only GPU compositing (`will-change: transform, opacity`).

## ADR-017: Harmonious Per-Section Champagne Palette & Dynamic `theme-color`
- **Date**: 2026-11-30
- **Decision**: Added per-section background tokens (`--bg-hero` `#F2ECE4` derived from `hero-background.webp`, `--bg-date` `#FCF8F0`, `--bg-verse` `#EFE4D2`, `--bg-countdown` `#F6EDE2`, `--bg-venue` `#EBE6D9`, `--bg-gallery` `#FAF5EE`, `--bg-footer` `#ECE2D1`), boundary-matched `--divider-from`/`--divider-to` gradients, `<meta name="color-scheme" content="light">`, dynamic `<meta name="theme-color">`, `body[data-active-section]` cue adaptation, and lightweight CSS radial vignettes (omitting SVG `<feTurbulence>` which dropped 4x CPU scroll from `58 fps` to `42 fps`).
- **Why**: Keeps every neighbor distinct (3.5%–8.5% lightness step), passes WCAG AA (`>= 4.5:1` muted/body, `>= 12.7:1` primary), matches iOS overscroll top/bottom colors, and maintains `58 fps` under 4x CPU throttling.

## ADR-018: Stateless Site — Reversal of ADR-015 First-Visit Memory
- **Date**: 2026-11-30
- **Decision**: **REVERSED** the `localStorage` (`invite_pass_v1`) and `firstVisitOnly` returning-guest bypass from ADR-015, as well as `?reset=1`. Added one-time legacy `removeItem("invite_pass_v1")` cleanup on load (without reading it), `history.scrollRestoration = "manual"` + `window.scrollTo(0, 0)`, and `vercel.json` (`Cache-Control: public, max-age=0, must-revalidate` for HTML/JS/CSS/config; immutable for `/assets/*` and `/vendor/*`).
- **Why**: Remembering `invite_pass_v1` caused returning visits to skip pacing/cues, and `scrollRestoration = "auto"` could fire `once: true` ScrollTrigger entrances mid-page on reload. Every open/reload now starts identically at the closed envelope gate with all effects and pacing active in memory only.

## ADR-019: Deploy Isolation (`scripts/prepare-deploy.mjs` -> `dist/`) & `X-Robots-Tag`
- **Date**: 2026-11-30
- **Decision**: Added `scripts/prepare-deploy.mjs` (zero-dependency Node script) to build `dist/` from an explicit allow-list (`index.html`, `css/`, `js/`, `config/`, `assets/`, `vendor/`), configured `vercel.json` with `buildCommand: "node scripts/prepare-deploy.mjs"`, `outputDirectory: "dist"`, and `X-Robots-Tag: noindex, nofollow` on all routes, and added `dist/` to `.gitignore`.
- **Why**: Serving the repository root directly exposed `/docs/PROGRESS.md`, `/AGENTS.md`, `/CLAUDE.md`, `/.claude/`, `/README.md`, and `/docs/evidence/` (HTTP 200). Isolating the deploy output in `dist/` ensures all internal docs, scripts, and reference/original folders return 404 in production.
