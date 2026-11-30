# Design Tokens

## 1. Color Palette
| Token | Hex | Usage |
| --- | --- | --- |
| `--bg-hero` | `#F2ECE4` | Section 1 Hero (derived from `hero-background.webp` dominant `#F2ECE4`) |
| `--bg-date` | `#FCF8F0` | Section 2A Date Reveal ivory |
| `--bg-verse` | `#EFE4D2` | Section 2B Quran Verse warm sand-champagne |
| `--bg-countdown` | `#F6EDE2` | Section 3 Countdown blush-champagne |
| `--bg-venue` | `#EBE6D9` | Section 4 Venue warm greige-ivory |
| `--bg-gallery` | `#FAF5EE` | Section 5 Gallery warm white |
| `--bg-footer` | `#ECE2D1` | Footer deep champagne |
| `--color-bg-paper` | `#fffdfb` | Main page paper background |
| `--color-bg-hero` | `#d8d1c6` | Hero backdrop fallback |
| `--color-surface-card` | `#fbf8f2` | Countdown, Venue, Gallery mat surfaces |
| `--color-surface-verse` | `#fbf8f3` | Quran verse card surface |
| `--color-surface-tile` | `#f5f1ea` | Scratch tile base surface |
| `--color-ink-primary` | `#2b1c13` | Primary headings, body, dark buttons |
| `--color-ink-verse` | `#2f2118` | Arabic Quran verse text |
| `--color-ink-muted` | `#6f5d4c` | Subtitles, secondary labels |
| `--color-ink-footer` | `#4a4a4a` | Footer text |
| `--color-accent-gold` | `#a48c69` | Hairline borders, ornaments, verse brackets, active dots |
| `--color-accent-gold-light` | `#b8a07a` | Audio button highlight stop |
| `--color-accent-gold-dark` | `#8c7250` | Audio button shadow stop |
| `--color-focus-ring` | `#8c7250` | Visible keyboard focus outline (`2px solid`, `2px` offset) |

### Section Background Contrast Ratios (WCAG 2.1)
| Section | Background | `primary` (`#2B1C13`) | `muted` (`#6F5D4C`) | `verse`/`footer` | `goldDark` (`#8C7250`) |
| --- | --- | --- | --- | --- | --- |
| Hero | `#F2ECE4` | `14.00:1` | `5.35:1` | — | `3.86:1` |
| Date+cards | `#FCF8F0` | `15.51:1` | `5.92:1` | — | `4.27:1` (large script) |
| Verse | `#EFE4D2` | `13.06:1` | `4.99:1` | `12.35:1` (`#2F2118`) | `3.60:1` |
| Countdown | `#F6EDE2` | `14.18:1` | `5.42:1` | — | `3.91:1` |
| Venue | `#EBE6D9` | `13.38:1` | `5.11:1` | — | `3.69:1` |
| Gallery | `#FAF5EE` | `15.15:1` | `5.79:1` | — | `4.17:1` |
| Footer | `#ECE2D1` | `12.71:1` | `4.85:1` | `6.85:1` (`#4A4A4A`) | `3.50:1` |

## 2. Typography
Google Fonts: `Cormorant Garamond`, `Pinyon Script`, `Cinzel`, `Jost`, `Amiri`, `Amiri Quran`.

| Role | Font Stack | Weights | Typical Sizes |
| --- | --- | --- | --- |
| `--font-script` | `'Pinyon Script', cursive` | `400` | `35px – 48px` (names, section titles) |
| `--font-serif` | `'Cormorant Garamond', Georgia, serif` | `300, 400, 500, 400i` | `15px – 46px` (date numerals, countdown, venue name) |
| `--font-eyebrow` | `'Cinzel', Georgia, serif` | `400, 500` | `9px – 11.8px` (uppercase labels, wide tracking `.14em–.32em`) |
| `--font-sans` | `'Jost', system-ui, sans-serif` | `300, 400, 500` | `12px – 15px` (accessible UI hints/body where needed) |
| `--font-arabic` | `'Amiri Quran', 'Amiri', serif` | `400` | `20px` (`line-height: 1.95`) for verse; `13px` `Amiri` for Surah ref |

## 3. Layout & Spacing
- `--stage-max-width`: `440px`
- `--card-max-width`: `352px`
- `--space-xs`: `8px`
- `--space-sm`: `16px`
- `--space-md`: `24px`
- `--space-lg`: `40px`
- `--space-xl`: `64px`
- `--radius-card`: `4px`
- `--radius-arch`: `154px 154px 3px 3px` (Venue map frame)
- `--radius-pill`: `9999px`

## 4. Shadows
- `--shadow-verse`: `-7px -7px 19px 0 rgba(42, 38, 38, 0.09)`
- `--shadow-card`: `0 12px 32px rgba(43, 28, 19, 0.08)`
- `--shadow-audio`: `0 8px 24px rgba(43, 28, 19, 0.22)`

## 5. Motion Durations & Easings
- `--ease-luxury`: `cubic-bezier(0.2, 0.7, 0.2, 1)`
- `--ease-out-expo`: `cubic-bezier(0.16, 0.84, 0.3, 1)`
- `--ease-odometer`: `cubic-bezier(0.2, 0.75, 0.25, 1)`
- `--dur-fast`: `0.3s`
- `--dur-reveal`: `1.1s`
- `--dur-sway`: `7.5s` – `9.4s` (infinite alternate)
- `--dur-scene`: `3.6s` (hero zoom-out)
- `--effect-duration`: `0.9s` (shared section entrance stagger duration)
- `--effect-stagger`: `0.1s` (heading-to-content stagger)
- `--effect-ease`: `cubic-bezier(0.22, 0.61, 0.36, 1)`
- `--effect-enter-y`: `18px`, `--effect-enter-scale`: `0.982`
- `--effect-exit-opacity`: `0.58`, `--effect-exit-scale`: `0.975`, `--effect-exit-y`: `-14px`
- Reduced motion (`prefers-reduced-motion: reduce`): all durations collapse to `0.01ms` / instant final state; infinite sway loops disabled.

## 6. Fluid Type Scale (`tokens.css`)
All sizes use `clamp(min, vw, max)` with `rem` bounds (`html { font-size: 100%; }`) so typography scales smoothly across viewports and honors user browser/system font-size settings.

| Token | Value | @ 320px | @ 360px | @ 768px+ (max) | Usage |
| --- | --- | --- | --- | --- | --- |
| `--fs-display` | `clamp(3.125rem, 14vw, 4.35rem)` | `50px` | `50.4px` | `69.6px` | Hero couple names, footer names |
| `--fs-h2` | `clamp(2.625rem, 11.8vw, 3.65rem)` | `42px` | `42.48px` | `58.4px` | Section script headings, unlocked/finished titles |
| `--fs-number` | `clamp(2.375rem, 10.6vw, 3.25rem)` | `38px` | `38.16px` | `52px` | Countdown numerals, hero day, scratch card values |
| `--fs-body` | `clamp(1.125rem, 5vw, 1.375rem)` | `18px` | `18px` | `22px` | Hero time/address/dresscode, verse text/ref, venue name/address, subtitles, footer closing |
| `--fs-label` | `clamp(1rem, 4.45vw, 1.1875rem)` | `16px` | `16.02px` | `19px` | Eyebrows, date labels, hints, gallery counter, gate hint |
| `--fs-button` | `clamp(1rem, 4.45vw, 1.125rem)` | `16px` | `16.02px` | `18px` | Primary CTA buttons (`Save the Date`, `GET DIRECTIONS`) |
| `--fs-small` | `clamp(0.875rem, 3.9vw, 1.0625rem)` | `14px` | `14.04px` | `17px` | Countdown unit labels, calendar link |
| `--fs-datecard-value` | `clamp(1.75rem, 32cqw, 2.5rem)` | `28px` | `30.72px` | `34.88px` | Scratch card Day & Year values (`container-type: inline-size`) |
| `--fs-datecard-month` | `clamp(1.25rem, 20cqw, 1.5rem)` | `20px` | `20px` | `21.8px` | Scratch card Month name (`container-type: inline-size`) |
| `--fs-datecard-label` | `clamp(0.8125rem, 14cqw, 0.9375rem)` | `13px` | `13.44px` | `15px` | Scratch card canvas label & Reveal button |

## 7. Section Transitions & Dividers (`tokens.css`)
- `--divider-height`: `44px`
- `--divider-overlap`: `-18px`
- `--divider-shadow`: `0 -10px 28px rgba(43, 28, 19, 0.065)`
- `--divider-gradient`: `linear-gradient(to bottom, rgba(216, 209, 198, 0.16) 0%, rgba(255, 253, 251, 0.96) 55%, var(--color-bg-paper) 100%)`
