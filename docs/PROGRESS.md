# Project Progress

## Current Phase
**Phase 5 — QA + Deploy Readiness (Complete & Verified)** — v1 build is release-ready.

## Done
- Reverse-engineered reference UX, layer stack, timings, scratch mechanics, verse pocket scroll, odometer countdown, map crop, and coverflow gallery (`docs/REFERENCE_ANALYSIS.md`).
- Defined product scope, per-section acceptance criteria, and v1 non-goals (`docs/PRD.md`).
- Defined module contracts, folder structure, config schemas, and z-index map (`docs/ARCHITECTURE.md`).
- Defined asset slot contract (`docs/ASSETS.md`), design tokens (`docs/DESIGN_TOKENS.md`), initial ADRs (`docs/DECISIONS.md`), and `.gitignore`.
- Created agent definitions, skills, and workflow commands under `.claude/`.
- **Phase 1 (Foundation + Gate)**: Vendored GSAP 3.12.5, scaffolded all core files, generated Gate + Hero WebP stand-ins, implemented Envelope Gate with 3D GSAP opening, keyboard activation, `?skip=1`, `prefers-reduced-motion`, and audio. Verified at `390x844` and `1280x800`.
- **Phase 2 (Hero + Date Reveal + Quran Verse)**: Hero full-viewport backdrop + swaying florals + staggered GSAP intro. Scratch-to-reveal canvas cards, verse Uthmani text verified against Quran.com API (ADR-007), 2-layer lace envelope with ScrollTrigger card rise. Verified at `390x844` and `1280x800`.
- **Phase 3 (Countdown + Venue)**: Drift-free `setTimeout` countdown with `?now=` and `visibilitychange` resync (ADR-008), RFC 5545 `.ics` Blob + Google Calendar link, arch-framed `loading="lazy"` venue map with accessible fallback card. Verified at `390x844`, `360x780`, and `1280x800`.
- **Phase 4 (Our Memories Gallery + Footer)**: Stacked-polaroid GSAP carousel with `touch-action: pan-y` swipe, axis-lock, prev/next buttons, diamond dots, keyboard arrows, `01 / 04` counter, neighbor preloading (ADR-009). Footer with floral SVG ornament. Ornamental section dividers. Verified at `390x844`, `360x780`, and `1280x800`.
- **Phase 5 (QA + Deploy Readiness)**:
  - Wedding date updated to **Saturday, 12 December 2026** (`2026-12-12T18:00:00+02:00`, ADR-014).
  - Replaced `album-1..4.webp` with real owner photos (stripped WebP in `assets/`, untouched originals archived in `_originals/album/`, per-image `object-position` in config, ADR-012).
  - Venue updated to **Lumira Hall**, Masaken Al Mohandesin, Nasr City, Cairo, Egypt (`30.08104, 31.34933`, Plus Code `8G2H38JX+CP8`, ADR-011).
  - Full-site QA audit across `360x740`, `390x844`, `768x1024`, `1440x900` with zero console errors and zero horizontal overflow.
  - Generated `og-image.webp` (`1200x630`, WebP) for WhatsApp/social link preview.
  - Added Open Graph, Twitter Card, `meta[name="robots" content="noindex,nofollow"]`, and inline SVG favicon to `index.html`.
  - Fixed P1 issues from QA audit: gate scroll-lock applied to `html` + `body` (via `is-gate-locked`), floral ornaments pulled further out of hero content area, verse card bottom padding increased so Surah reference clears the envelope front layer, `#venue-fallback` marked `aria-hidden="true" inert` to remove duplicate links from tab order, `dir="rtl" lang="ar"` moved to the `<article>` container.
  - Cleaned dead/unmapped files from `assets/` (11 files removed).
  - `verify-assets`: 22 slots — all PASS, zero missing, zero `_private-reference` refs, zero unmapped files.
  - Written `README.md` with beginner-friendly personalization guide and Cloudflare Pages drag-and-drop deployment steps with custom domain instructions.
  - Section transitions & first-visit pacing: unified `.section-divider` sheet transitions, `js/pacing.js` (`max-height` + `overflow: clip`, `performance.now()` dwell timers, 60s fail-open safety net, `invite_pass_v1` memory), Date scratch-card gate with 10s shimmer hint, and fixed `#scroll-cue` (ADR-015).
  - Date scratch card typography tuned with card-relative `cqw` tokens (`--fs-datecard-value`, `--fs-datecard-month`, `--fs-datecard-label`) + `vw` fallbacks and resize canvas redraw (`css/tokens.css`, `css/date-verse.css`, `js/sections/date-verse.js`).
  - Section background palette: per-section `--bg-*` tokens (`#F2ECE4`..`#ECE2D1`), boundary-matched `--divider-from`/`--divider-to` gradients, `color-scheme: light`, dynamic `theme-color` & cue adaptation, verified at 1x/2x DPR and `58 fps` under 4x CPU throttling (ADR-017).
  - Stateless architecture: removed all client-side persistence (`invite_pass_v1`, `firstVisitOnly`, `?reset=1`), added legacy `removeItem` cleanup, `history.scrollRestoration = "manual"`, `vercel.json` revalidation headers, and `verify-no-persistence` gate (ADR-018).
  - **Step 4 Playwright verification (ADR-018)**: 78/78 assertions PASS (`verify_v2.mjs`) — Run 1 vs Run 2 gate/dwell timings match within `44ms` (`<= 300ms`), Date gate locks at 2/3 and unlocks at 3/3, all 6 storage APIs empty/zero, pre-seeded `invite_pass_v1` removed, mid-page reload resets `scrollY=0`, `?skip=1` & `?pace=off` work, zero unclipped overflow across `320/360/390/412/768/1440`, reduced-motion unlocks in `1555ms`.
  - **Release safety & deploy isolation (ADR-019)**: Created `scripts/prepare-deploy.mjs` (`dist/` allow-list build), updated `vercel.json` (`buildCommand`, `outputDirectory: "dist"`, `X-Robots-Tag: noindex, nofollow`), added `dist/` to `.gitignore`, verified all sensitive paths return `404` from `dist/` (`8125`) and `dist/` smoke test PASS.

## Blocked / Open (Owner Action Required)
- **License Gate**: Owner must choose Option A (direct use of `assets.zip`) or Option B (keep placeholder assets).
- **Personalization**: Replace placeholder assets (`album-1..4.webp`, `song.mp3`, `og-image.webp`) and update `config/invitation.config.js` with real couple/event data before deploying.

## Known Issues / Open Questions
1. Lighthouse mobile score not measured in this environment (no headless Chrome with throttling). Recommend running `npx lighthouse http://localhost:8124/?skip=1 --preset=perf --throttling-method=simulate --throttling.cpuSlowdownMultiplier=4` after the owner replaces heavy placeholder assets with optimized real photos.
2. `prefers-reduced-motion: reduce` verified at CSS level; JS animation paths are guarded by `ctx.reducedMotion` but runtime emulation is not available in the browser sandbox tool.

## Done
- Reverse-engineered reference UX, layer stack, timings, scratch mechanics, verse pocket scroll, odometer countdown, map crop, and coverflow gallery (`docs/REFERENCE_ANALYSIS.md`).
- Defined product scope, per-section acceptance criteria, and v1 non-goals (`docs/PRD.md`).
- Defined module contracts, folder structure, config schemas, and z-index map (`docs/ARCHITECTURE.md`).
- Defined asset slot contract (`docs/ASSETS.md`), design tokens (`docs/DESIGN_TOKENS.md`), initial ADRs (`docs/DECISIONS.md`), and `.gitignore`.
- Created agent definitions, skills, and workflow commands under `.claude/`.
- **Phase 1 (Foundation + Gate)**:
  - Vendored GSAP `3.12.5` (`gsap.min.js`, `ScrollTrigger.min.js`) under `vendor/gsap/`.
  - Scaffolded `index.html`, `css/tokens.css`, `css/base.css`, `config/invitation.config.js`, `config/assets.map.js`, `js/main.js`, `js/scroll.js`, `js/audio.js`, `js/utils/dom.js`, and `js/utils/motion.js`.
  - Generated original WebP stand-in assets for Gate slots (`flap-left`, `flap-right`, `flap-bottom`, `flap-top`, `seal`), preloaded Hero stand-ins, and `song.mp3` placeholder under `assets/` matching exact `docs/ASSETS.md` dimensions and alpha.
  - Implemented Envelope Gate (`css/gate.css`, `js/sections/gate.js`) with `100dvh` lock, 4-flap 3D GSAP opening timeline, keyboard activation, `?skip=1`, `prefers-reduced-motion`, and audio playback on user gesture.
  - Verified Gate via `verify-assets` and browser checks at `390x844` and `1280x800` (zero console errors, zero failed requests).
- **Phase 2 (Hero + Date Reveal + Quran Verse)**:
  - Implemented Section 1 Hero (`css/hero.css`, `js/sections/hero.js`) with full-viewport backdrop, bottom dissolve, 4 swaying botanical ornaments, config-driven typography/date grid, and staggered GSAP intro timeline (`playIntro()`).
  - Implemented Section 2 Date Reveal & Quran Verse (`css/date-verse.css`, `js/sections/date-verse.js`) with 3 `devicePixelRatio`-aware champagne-gold foil `<canvas>` scratch cards, interpolated Pointer Events, throttled downsampled grid auto-reveal (`>=50%`), keyboard `Reveal` fallback buttons, `"You're invited!"` unlock trigger, and 2-layer lace envelope with ScrollTrigger-driven card rise.
  - Verified exact Uthmani text for Surat Ar-Rum (`30:21`, `id: 3430`) against Quran.com v4 API (`text_uthmani`) and updated `config/invitation.config.js`.
  - Generated Section 2 WebP stand-ins (`lace-envelope-back`, `lace-envelope-front`, `scratch-coat-day/month/year`) and verified all 15 Phase 1+2 slots via `verify-assets` and browser checks (`390x844` & `1280x800`, 0 console errors).
- **Phase 3 (Countdown + Venue)**:
  - Generated `countdown-bg.webp` (`1088x1681`, WebP, no alpha) champagne linen/paper stand-in and updated `docs/ASSETS.md`.
  - Implemented `js/utils/ics.js` (RFC 5545 `.ics` Blob generator with UTC conversion and `VALARM`, plus Google Calendar URL builder), `css/countdown.css`, and `js/sections/countdown.js` (whole-second aligned `setTimeout` from `Date.now()` + `?now=` offset, `visibilitychange` resync, per-digit change animation, `role="timer"` without `aria-live`, `"Today we say 'I do'"` end state).
  - Implemented `css/venue.css` and `js/sections/venue.js` with arch-framed `loading="lazy"` Google Maps `<iframe>`, sepia/desaturated styling, offline/error static fallback card, and `"GET DIRECTIONS"` link (`target="_blank" rel="noopener noreferrer"`).
  - Verified Phase 3 at `390x844`, `360x780`, and `1280x800` with 0 console errors, 0 failed local requests, `.ics` download, and `?now=` end-state check.

- **Phase 4 (Our Memories Gallery + Footer)**:
  - Generated `album-1.webp` through `album-4.webp` (`640x1000`, WebP, no alpha, clearly labeled placeholder cards) and updated `docs/ASSETS.md`.
  - Implemented Section 5 Gallery (`css/gallery.css`, `js/sections/gallery.js`) as a stacked-polaroid carousel with GSAP transitions, pointer-drag/swipe (`touch-action: pan-y` preserving vertical scroll), prev/next `<button>`s, diamond dots, keyboard Left/Right arrows, `"01 / 04"` counter, neighbor preloading, and fixed `640/1000` aspect-ratio frames.
  - Implemented Footer (`css/footer.css`, `js/sections/footer.js`) with floral/heart SVG ornament, closing message, couple script names, safe-area bottom clearance for the audio toggle, and ornamental `.section-divider` transitions across sections.
  - Verified Phase 4 at `390x844`, `360x780`, and `1280x800` with 0 console errors, 0 failed local requests, swipe/arrow/dot/keyboard sync, and zero horizontal overflow.

## Next
- Begin **Phase 5: QA + Deploy Readiness** (full-site `verify-section` + `verify-assets` pass, `og-image.webp` + `og:image` meta tags, reduced-motion & accessibility audit).
- Receive owner's **License Gate** answer (A or B) whenever ready to replace stand-in assets if Option A.

## Blocked
- **License Gate**: Waiting for owner to choose Option A or Option B.
- **Asset Pack Inspection**: `assets.zip` is not yet in `d:\Champagne-Lace-Rebuild`, so pixel dimensions/alpha of the pack could not be verified yet.

## Known Issues / Open Questions
1. Where is `assets.zip` located, and do you have rights to use it directly (Option A) or should we use `_private-reference/` + original placeholders (Option B)?
2. Confirm exact couple names, wedding date/time (`+02:00`), venue name/address/Google Maps query, and dress code for `config/invitation.config.js` (currently seeded with sample values).

---

## Phase Plan & Acceptance Criteria

### Phase 1–4: Complete (see Done above)

### Phase 5: QA + Deploy Readiness — COMPLETE
- **Deliverables**: Full `verify-assets` pass, QA audit across 4 viewports, Open Graph / Twitter meta, `noindex` robots, favicon, `og-image.webp`, P0/P1 bug fixes, `README.md`.
- **Acceptance Criteria**: ✅ Zero console errors, ✅ zero `_private-reference/` refs, ✅ all 22 asset slots verified, ✅ PRD ACs confirmed, ✅ deploy guide written.

---

## Section Effects & Pacing Audit (Post-Fix — All WORKS)

| Section | Entrance | Parallax / Float | Divider Above | Exit of Previous | Pacing Lock | Cue |
| --- | --- | --- | --- | --- | --- | --- |
| **Hero** | WORKS (`playIntro`) | WORKS (`.hero-backdrop` + florals) | N/A | N/A | WORKS (`3513ms`) | WORKS (`ring`→`arrow`) |
| **Date cards** | WORKS (stagger + scale) | WORKS (hint parallax) | WORKS | WORKS (Hero exit) | WORKS (3-card gate) | WORKS (`dots`) |
| **Verse** | WORKS (stagger + scale) | WORKS (pocket + back parallax) | N/A (sub-block) | WORKS (Date exit) | WORKS (`3051ms`) | WORKS (`ring`→`arrow`) |
| **Countdown** | WORKS (stagger + scale) | WORKS (card + florals) | WORKS | WORKS (Verse exit) | WORKS (`3000ms`) | WORKS (`ring`→`arrow`) |
| **Venue** | WORKS (stagger + scale) | WORKS (arch + floral) | WORKS | WORKS (Countdown exit) | WORKS (`3000ms`) | WORKS (`ring`→`arrow`) |
| **Gallery** | WORKS (stagger + scale) | WORKS (stage parallax) | WORKS | WORKS (Venue exit) | WORKS (`3000ms`) | WORKS (`ring`→`arrow`) |
| **Footer** | WORKS (stagger + scale) | WORKS (ornament parallax) | WORKS | WORKS (Gallery exit) | WORKS (end/`invite_pass_v1`) | WORKS (hidden) |

---

## Section Background Audit (Pre-Palette)

| Section | Current Background | Asset Slot | Opaque Full-Bleed? | Measured Image Dominant / Edges |
| --- | --- | --- | --- | --- |
| **Hero** | `#D8D1C6` fallback + image + bottom dissolve | `hero-background` | Yes (`1088x2872`) | Dominant `#F2ECE4`, top `#E8DED1`, bottom `#FEFCFB` |
| **Date+cards** | `#FFFDFB` (`--color-bg-paper`) | `scratch-coat-*` (tiles only) | No | — |
| **Verse** | `#FFFDFB` (`--color-bg-paper`) | `lace-envelope-back/front` (RGBA) | No | Lace `#E3D8C7` / `#E6DECF` |
| **Countdown** | `#FFFDFB` outer + `#FBF8F2` card | `countdown-bg` (inside card, `0.45` opacity) | No (card-only) | Dominant `#F7F2EA`, top `#F8F4EB`, bottom `#F4EEE4` |
| **Venue** | `#FFFDFB` (`--color-bg-paper`) | `flower-peony` (RGBA) | No | — |
| **Gallery** | `#FFFDFB` (`--color-bg-paper`) | `album-1..4` (inside polaroids) | No | — |
| **Footer** | `#FFFDFB` (`--color-bg-paper`) | Inline SVG ornament | No | — |
