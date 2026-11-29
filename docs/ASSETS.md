# Asset Slot Contract

Every visual and audio asset is a named **slot** referenced via `config/assets.map.js`.
- **Rule**: No file from `_private-reference/` may ever be referenced by code or placed in deployable folders.
- **Format**: Images in `.webp`; audio in `.mp3`.
- **Pack Inspection Status**: `assets.zip` was not yet found in `d:\Champagne-Lace-Rebuild` during initialization, so actual pack dimensions/alpha are **unverified** and awaiting pack placement + License Gate answer (A or B).

## Required & Optional Slots

| Slot Name | Expected Filename | Section / Use | Size (px) | Format | Alpha | Z-Layer | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `flap-left` | `flap-left.webp` | Gate: Left envelope flap | `840x1455` | WebP | Yes | `1001` | `placeholder (ready)` |
| `flap-right` | `flap-right.webp` | Gate: Right envelope flap | `850x1455` | WebP | Yes | `1002` | `placeholder (ready)` |
| `flap-bottom` | `flap-bottom.webp` | Gate: Bottom envelope flap | `1170x825` | WebP | Yes | `1003` | `placeholder (ready)` |
| `flap-top` | `flap-top.webp` | Gate: Top envelope flap | `1015x725` | WebP | Yes | `1004` | `placeholder (ready)` |
| `seal` | `seal.webp` | Gate: Interactive wax seal | `500x500` | WebP | Yes | `1005` | `placeholder (ready)` |
| `hero-background` | `hero-background.webp` | Sec 1: Hero full-bleed backdrop | `1088x2872` | WebP | No | `1` | `placeholder (preloaded)` |
| `hero-roses` | `hero-roses.webp` | Sec 1: Top-left swaying roses | `521x680` | WebP | Yes | `4` | `placeholder (preloaded)` |
| `flower-peony` | `flower-peony.webp` | Sec 1 & 4: Peony ornament | `480x760` | WebP | Yes | `4` | `placeholder (preloaded)` |
| `flower-lilies` | `flower-lilies.webp` | Sec 1 & 3: Lilies ornament | `450x624` | WebP | Yes | `4` | `placeholder (preloaded)` |
| `flower-roses` | `flower-roses.webp` | Sec 1 & 3: Roses ornament | `390x755` | WebP | Yes | `4` | `placeholder (preloaded)` |
| `scratch-coat-day` | `scratch-coat-day.webp` | Sec 2: Day tile scratch coating | `300x345` | WebP | No | `40` | `placeholder (ready)` |
| `scratch-coat-month` | `scratch-coat-month.webp` | Sec 2: Month tile scratch coating | `300x345` | WebP | No | `40` | `placeholder (ready)` |
| `scratch-coat-year` | `scratch-coat-year.webp` | Sec 2: Year tile scratch coating | `300x345` | WebP | No | `40` | `placeholder (ready)` |
| `lace-envelope-back` | `lace-envelope-back.webp` | Sec 2: Verse pocket back | `1050x1155` | WebP | Yes | `10` | `placeholder (ready)` |
| `lace-envelope-front` | `lace-envelope-front.webp` | Sec 2: Verse pocket front | `1050x1155` | WebP | Yes | `30` | `placeholder (ready)` |
| `countdown-bg` | `countdown-bg.webp` | Sec 3: Countdown card/backdrop | `1088x1681` | WebP | No | `2` | `placeholder (ready)` |
| `album-1` | `album-1.webp` | Sec 5: Gallery photo 1 (portrait) | `1024x1009` | WebP | No | `40` | `filled` |
| `album-2` | `album-2.webp` | Sec 5: Gallery photo 2 (portrait) | `1024x1014` | WebP | No | `40` | `filled` |
| `album-3` | `album-3.webp` | Sec 5: Gallery photo 3 (portrait) | `1024x1021` | WebP | No | `40` | `filled` |
| `album-4` | `album-4.webp` | Sec 5: Gallery photo 4 (portrait) | `1024x1009` | WebP | No | `40` | `filled` |
| `og-image` | `og-image.webp` | Social share preview (`og:image`) | `1200x630` | WebP | No | `—` | `placeholder (ready)` |
| `song` | `song.mp3` | Background music | `—` | MP3 | — | `—` | `placeholder` (always owner's) |

## Optional Slots (map only if used by a section)
| Slot Name | Expected Filename | Section / Use | Size (px) | Format | Alpha | Z-Layer | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `heart-small` | `heart-small.webp` | Sec 2: Floating heart accent | `207w` | WebP | Yes | `5` | `missing` (optional) |
| `heart-large` | `heart-large.webp` | Sec 2: Floating heart accent | `324w` | WebP | Yes | `5` | `missing` (optional) |
| `closing-heart` | `closing-heart.webp` | Footer: Small heart ornament | `120w` | WebP | Yes | `5` | `missing` (optional) |

## Ignored Pack Files
- `extra-1.webp`: Nearly empty (<1KB) — ignored.
- `champagne-lace.jpg`: Thumbnail — not a slot.
- `countdown-linen.*`: Optional/unmapped unless needed by Section 3.
