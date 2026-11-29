# Product Requirements Document (PRD)

## 1. Overview
A single-page, mobile-first luxury wedding invitation website ("Champagne Lace") designed to be shared via WhatsApp on mobile phones. All couple/event content is driven by `config/invitation.config.js` and all visual/audio assets by `config/assets.map.js`.

## 2. Target Experience
- **Primary viewport**: Mobile portrait (`360px–430px` wide, `100dvh` with safe-area insets).
- **Desktop presentation**: Centered mobile stage (`max-width: 440px`) framed cleanly on a matching champagne-ivory backdrop so the composition and proportions stay intact.
- **Audio**: Background music (`song.mp3`) begins on the user's wax-seal click gesture, with a persistent floating play/pause button.

## 3. Section List & Acceptance Criteria

### Gate: Invitation Envelope Overlay (not a section)
- Covers the viewport (`100dvh`) on initial load unless `?skip=1` is present.
- Displays 4 overlapping envelope flaps (left, right, top, bottom), centered wax seal, and "Click to open" prompt.
- **AC-G1**: Clicking/activating the wax seal (mouse, touch, or keyboard `Enter`/`Space`) triggers the 4-flap opening sequence and reveals Section 1 behind it.
- **AC-G2**: Background audio starts cleanly on the seal click; floating audio toggle becomes visible and toggles play/pause.
- **AC-G3**: Once opened, the gate overlay is removed/hidden (`inert` / `aria-hidden="true"` / `display: none`) so it does not intercept scroll or focus.
- **AC-G4**: `?skip=1` bypasses the gate immediately for development/testing.

### Section 1: Hero
- Displays eyebrow ("YOU ARE INVITED TO THE WEDDING OF"), couple names (large script), date (Month / Day / Year with vertical rules), time, venue name & city, and dress code.
- Framed by full-bleed background photo, swaying floral ornaments, and a soft bottom gradient dissolve into `#fffdfb`.
- **AC-1.1**: All text comes from `invitation.config.js`.
- **AC-1.2**: Reveal animation plays smoothly after the gate opens (or immediately with `?skip=1`).
- **AC-1.3**: Respects `prefers-reduced-motion` (shows final state without motion).

### Section 2: Date Reveal & Quran Verse
- **Part A — Scratch-to-Reveal Date**:
  - Title ("The Date"), hint ("Scratch to reveal the date"), and 3 scratchable tiles (Day, Month, Year).
  - **AC-2.1**: Supports mouse, touch, and keyboard accessibility (e.g., focusable tile or "Reveal" fallback for keyboard/screen-reader users).
  - **AC-2.2**: Clearing ~40–50% of a tile auto-reveals that tile smoothly.
  - **AC-2.3**: Revealing all 3 tiles triggers the "You're invited!" message reveal.
- **Part B — Quran Verse in Lace Envelope**:
  - Displays Bismillah, Surat Ar-Rum 21 (`﴿ ... ﴾`), and Surah reference on a cream card tucked inside a two-layer lace envelope (`lace-envelope-back` behind card, `lace-envelope-front` in front).
  - **AC-2.4**: Scrolling through the section creates the effect of the verse card rising out of the lace envelope pocket.
  - **AC-2.5**: Arabic text renders in `Amiri Quran` / `Amiri` with `dir="rtl"` and proper line-height.

### Section 3: Countdown & Save the Date
- Framed card with floral accents, eyebrow, "Our Wedding Day" title, formatted date, gold diamond ornament, 4-column timer (`DAYS`, `HOURS`, `MINUTES`, `SECONDS`), subtitle, and "Save the Date" button.
- **AC-3.1**: Target date/time uses the ISO string with `+02:00` offset from `invitation.config.js`.
- **AC-3.2**: `?now=<ISO>` overrides the current time for deterministic testing.
- **AC-3.3**: Uses `role="timer"` without chatty `aria-live` announcements.
- **AC-3.4**: Clicking "Save the Date" downloads a valid `.ics` calendar file generated from `invitation.config.js`.

### Section 4: Wedding Venue
- Eyebrow, "Wedding Venue" title, venue name, address, arch-framed embedded Google Map, floral ornament, and "Get Directions" button.
- **AC-4.1**: Map `<iframe>` is `loading="lazy"` and uses `venue.mapEmbedQuery` from config.
- **AC-4.2**: "Get Directions" opens Google Maps in a new tab (`rel="noopener noreferrer"`) using `venue.directionsQuery`.

### Section 5: Our Memories (Gallery)
- Eyebrow, "Our Memories" title, interactive 3D coverflow / card gallery with prev/next `<button>` controls, touch swipe, keyboard arrow support, indicator dots, and `01 / 04` counter.
- **AC-5.1**: Images are lazy-loaded with explicit portrait `aspect-ratio` and `alt` text from config.
- **AC-5.2**: Prev/next buttons, swipe gestures, dots, and Left/Right arrow keys all stay synchronized with the `01 / 04` counter.

### Footer
- Displays closing message ("Hope to see you there!"), couple names, and optional closing heart ornament.
- **AC-F1**: All text comes from `invitation.config.js`.

## 4. Non-Goals (v1)
- No RSVP form or attendance submission.
- No backend server, API, or database.
- No multi-page routing.
- No CMS or admin dashboard.
- No build step / bundler.
