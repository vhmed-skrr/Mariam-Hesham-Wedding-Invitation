# Reference Behavior Analysis

Reverse-engineered from `https://mithaq-invitation.com/preview-sample/champagne-lace` (observed at mobile `403x890` and desktop `1219x890`). Mechanisms, timings, and layer structure only — no copied source or hotlinked assets.

## 1. Gate: Envelope Overlay
- **Layer Stack (bottom to top within the gate overlay)**:
  1. Left flap (`flap-left`)
  2. Right flap (`flap-right`)
  3. Bottom flap (`flap-bottom`)
  4. Top flap (`flap-top`)
  5. Wax seal (`seal`, interactive trigger)
  6. "Click to open" label
- **Opening Sequence (triggered on wax seal click at `t = 0s`)**:
  1. `0.0s – 1.5s`: "Click to open" label fades out (`opacity: 1 -> 0`).
  2. `1.0s – 2.5s`: Wax seal scales up slightly (`1 -> 1.22`) and fades out (`opacity: 1 -> 0`).
  3. `2.5s – 4.0s`: Top flap slides up (`translateY(-100%)`), bottom flap slides down (`translateY(+100%)`).
  4. `2.5s – 5.0s`: Left flap slides left (`translateX(-110%)`) and right flap slides right (`translateX(+110%)`) over `2.0s`, then fade `opacity: 1 -> 0` over the final `0.5s`.
- **Side Effects on Open**:
  - Hero reveal animation begins behind the parting flaps (`~0.35s` after click).
  - Background music `<audio>` starts playing from the user gesture, and the floating audio control button fades in (`0.3s`).
- **Rebuild Adaptation**: Make the gate cover `100dvh` on all viewports (unless `?skip=1`) using GSAP timelines with `transform`/`opacity` only, and scale flap translations proportionally to viewport/stage size.

## 2. Section 1: Hero
- **Composition**: Full-bleed background photo (`#d8d1c6` fallback) with a subtle bottom gradient dissolve into `#fffdfb`. Swaying botanical ornaments on edges (`7.2s–9.4s` infinite alternate gentle rotation `~±0.8deg`).
- **Typography Stack (centered card)**:
  - Eyebrow (`Cinzel`, uppercase, wide tracking)
  - Couple names (`Pinyon Script`, large, `&` in italic `Cormorant Garamond`)
  - 3-column date grid: Month | Day (flanked by `1px` vertical rules) | Year
  - Time, venue + city, dress code.
- **Reveal Motion**:
  - Background scene subtly zooms out (`scale(1.075) -> scale(1)`, `3.6s`).
  - Card lines rise (`translateY(9px) -> 0`, `1.1s`) with staggered delays (`0.55s` to `2.1s`).
  - Vertical date rules grow from center (`scaleY(0 -> 1)`, `1.2s`).
  - Flowers bloom/fade in (`2.4s`, staggered).

## 3. Section 2: Date Reveal & Quran Verse
- **Part A — Scratch-to-Reveal**:
  - 3 portrait tiles (`aspect-ratio: 1 / 1.15`, e.g. `104x120px` rendered) for Day, Month, Year.
  - Each tile has an underlying paper-textured value layer and an overlaying `<canvas>` coated with the scratch texture.
  - Pointer drag (`pointerdown` + `pointermove` with `touch-action: none`) erases circular brush strokes (`globalCompositeOperation = 'destination-out'`).
  - **Auto-reveal threshold**: When ~40–50% of pixels are cleared, the canvas fades out (`opacity: 0`, `0.55s`) and is disabled/removed.
  - **Completion trigger**: Once all 3 tiles are revealed, `"You're invited!"` fades and rises into view (`1.1s`).
- **Part B — Quran Verse in Lace Envelope**:
  - **Pocket Depth via DOM/z-index order**:
    1. Decorative floating hearts (optional, gentle vertical bobbing `±10px`, `~2s` loop)
    2. `lace-envelope-back` (behind card)
    3. Verse card (`#fbf8f3`, subtle shadow, Bismillah + Surat Ar-Rum 21 + Surah ref)
    4. `lace-envelope-front` (in front of card, masking the lower portion)
  - **Scroll-Linked Reveal**: As the user scrolls through the section, the envelope layers translate downward relative to the card (or the card translates upward out of the pocket) by `~85px`, revealing the verse from inside the lace pocket. (GSAP `ScrollTrigger` `scrub: true` on `transform: translateY()`).

## 4. Section 3: Countdown & Save the Date
- **Composition**: Centered `#fbf8f2` framed card flanked by swaying floral clusters on `#fffdfb` paper.
- **Odometer Digits**: 4 columns (`DAYS | HOURS | MINUTES | SECONDS`) separated by `1px` vertical rules. Each digit uses a vertical strip (`0..9`) translating by `translateY(-digit * 1.1em)` (`~620ms` for seconds, `~1500ms` for slower units, `cubic-bezier(0.2, 0.75, 0.25, 1)`).
- **Save the Date**: Generates a client-side `.ics` iCalendar file via `Blob` or `data:text/calendar` URI with event start, end, summary, location, and 1-day reminder (`VALARM`).

## 5. Section 4: Wedding Venue
- **Composition**: Eyebrow, script title, venue name, uppercase address, arch-shaped map frame (`border-radius: 50% 50% 3px 3px / ...`), floral accent, and "Get Directions" link button.
- **Map Chrome Crop & Styling**: The Google Maps `<iframe>` is offset upward inside an `overflow: hidden` arch container to crop default top search UI, with a warm sepia/desaturated CSS filter (`sepia(.32) saturate(.72) contrast(.97) brightness(1.02)`) to match the champagne palette.

## 6. Section 5: Our Memories (Gallery)
- **Composition**: Portrait cards (`~0.64` aspect ratio, ivory mat `#fbf8f2` with inner gold hairline border).
- **Coverflow Carousel**:
  - Active slide: `translateX(0) scale(1) rotateY(0deg)`, `opacity: 1`, highest z-index.
  - Adjacent slides: `translateX(±128px) scale(0.8) rotateY(∓24deg)` with a subtle dark wash overlay.
- **Interaction**: Pointer/touch horizontal swipe (`touch-action: pan-y`), prev/next circular buttons, diamond indicator dots, keyboard Left/Right arrows, and `01 / 04` counter.

## 7. Footer & Floating Audio Control
- **Footer**: Centered closing line ("Hope to see you there!"), couple names, and optional small heart ornament.
- **Floating Audio Button**: Fixed bottom-right (`20px` + safe-area inset), `60x60px` circular champagne-gold gradient button toggling background audio.

## Section transitions
- Headless inspection of the live reference (`https://mithaq-invitation.com/preview-sample/champagne-lace`) returned only a `158px` `.container` element (no section boundaries exposed), so we apply the unified layered-sheet fallback:
  - Every section boundary uses a single reusable `.section-divider` mechanism (`--divider-height: 44px`, `--divider-overlap: -18px`, `--divider-shadow: 0 -10px 28px rgba(43, 28, 19, 0.065)`, `--divider-gradient`) with an original lace/floral SVG ornament so each incoming section reads as a soft paper sheet overlapping the previous one.
  - Section entrances animate only `transform` (`translateY`) and `opacity` via `registerScrollReveal` (`duration: 0.9–1.0s`, `ease: "power2.out"`).
