# Design Tokens

## 1. Color Palette
| Token | Hex | Usage |
| --- | --- | --- |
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
- Reduced motion (`prefers-reduced-motion: reduce`): all durations collapse to `0.01ms` / instant final state; infinite sway loops disabled.
