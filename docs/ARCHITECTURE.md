# Architecture Specification

## 1. Tech Stack & Constraints
- **Zero build step**: Native ES Modules (`<script type="module" src="js/main.js"></script>`).
- **Animation**: GSAP + ScrollTrigger pinned to an exact version (e.g. `3.12.5`) and vendored locally under `vendor/gsap/`.
- **Styling**: Plain CSS with custom properties (`css/tokens.css`, `css/base.css`, plus one CSS file per section).

## 2. Folder Structure
```text
/
├── index.html
├── config/
│   ├── invitation.config.js   # All text, dates, venue, verse, gallery, audio
│   └── assets.map.js          # Slot name -> asset file path
├── css/
│   ├── tokens.css             # Design tokens (from DESIGN_TOKENS.md)
│   ├── base.css               # Reset, typography, stage framing, a11y utilities
│   ├── gate.css               # Envelope overlay
│   ├── hero.css               # Section 1: Hero
│   ├── date-verse.css         # Section 2: Scratch date + Quran verse envelope
│   ├── countdown.css          # Section 3: Countdown + Save the Date
│   ├── venue.css              # Section 4: Venue + Map
│   ├── gallery.css            # Section 5: Our Memories
│   └── footer.css             # Footer + floating audio control
├── js/
│   ├── main.js                # App bootstrap, query params (?skip=1, ?now=, ?pace=off, ?reset=1), audio controller
│   ├── pacing.js              # First-visit section pacing, Date scratch gate, scroll cue, fail-open safety net
│   ├── utils/
│   │   ├── dom.js             # Safe DOM helpers, asset slot resolver
│   │   ├── motion.js          # prefers-reduced-motion helper, GSAP setup
│   │   └── ics.js             # Client-side .ics calendar generator
│   ├── scroll.js              # Shared section entrance, parallax, and exit ScrollTrigger helpers
│   └── sections/
│       ├── gate.js
│       ├── hero.js
│       ├── date-verse.js
│       ├── countdown.js
│       ├── venue.js
│       ├── gallery.js
│       └── footer.js
├── vendor/
│   └── gsap/
│       ├── gsap.min.js
│       └── ScrollTrigger.min.js
├── assets/                    # Deployable WebP images & MP3 audio
├── _private-reference/        # Gitignored! Original pack for measurement only (if Option B)
├── docs/                      # Project documentation
└── .claude/                   # Agent definitions, skills, and workflow commands
```

## 3. Section Module Contract
Every section JS module in `js/sections/<name>.js` MUST export:
```js
/**
 * Mounts DOM content from config, binds events, and registers GSAP/ScrollTrigger animations.
 * @param {object} ctx - { config, assets, reducedMotion, now, onGateOpen }
 */
export function init(ctx) {}

/**
 * Cleans up event listeners, timers, and ScrollTrigger instances created by this section.
 */
export function destroy() {}
```
Rules:
- Sections read content ONLY from `ctx.config` (`invitation.config.js`).
- Sections resolve image/audio paths ONLY via `ctx.assets` (`assets.map.js`).
- Each section has a matching `css/<name>.css` scoped to its section root class/ID.

## 4. Config Schemas

### `config/invitation.config.js`
```js
export const INVITATION_CONFIG = {
  meta: {
    title: "Amira & Yusuf — Wedding Invitation",
    description: "You are invited to the wedding of Amira & Yusuf.",
    lang: "en",
  },
  couple: {
    partnerOne: "Amira",
    partnerTwo: "Yusuf",
    ampersand: "&",
    displayNames: "Amira & Yusuf",
  },
  event: {
    isoDateTime: "2027-01-15T18:00:00+02:00",
    endIsoDateTime: "2027-01-16T00:00:00+02:00",
    eyebrow: "YOU ARE INVITED TO THE WEDDING OF",
    monthDisplay: "JANUARY",
    dayDisplay: "15",
    yearDisplay: "2027",
    timeDisplay: "at six o'clock in the evening",
    dressCode: "Dresscode: please wear something white or brown",
  },
  dateReveal: {
    title: "The Date",
    hint: "✦ Scratch to reveal the date ✦",
    tiles: [
      { key: "day", label: "Day", value: "15" },
      { key: "month", label: "Month", value: "January" },
      { key: "year", label: "Year", value: "2027" },
    ],
    unlockedMessage: "You’re invited!",
  },
  verse: {
    bismillah: "﷽",
    text: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ",
    reference: "سورة الروم - الآية ٢١",
  },
  countdown: {
    eyebrow: "COUNTING DOWN TO",
    title: "Our Wedding Day",
    dateLabel: "JANUARY 15, 2027",
    subtitle: "until we say “I do”",
    ctaLabel: "Save the Date",
    icsFilename: "wedding.ics",
  },
  venue: {
    eyebrow: "JOIN US AT",
    title: "Wedding Venue",
    name: "Lumira Hall",
    address: "Masaken Al Mohandesin, Nasr City, Cairo, Egypt",
    mapEmbedQuery: "30.08104,31.34933",
    directionsQuery: "30.08104,31.34933",
    ctaLabel: "GET DIRECTIONS",
  },
  gallery: {
    eyebrow: "A LITTLE ALBUM OF",
    title: "Our Memories",
    items: [
      { slot: "album-1", alt: "Couple portrait 1" },
      { slot: "album-2", alt: "Couple portrait 2" },
      { slot: "album-3", alt: "Couple portrait 3" },
      { slot: "album-4", alt: "Couple portrait 4" },
    ],
  },
  footer: {
    closingLine: "Hope to see you there!",
  },
  audio: {
    slot: "song",
    labelPlay: "Play background music",
    labelPause: "Pause background music",
  },
  pacing: {
    enabled: true,
    firstVisitOnly: true,
    showCue: true,
    reducedMotionDwellMs: 1500,
    dwellMs: { hero: 3500, verse: 3000, countdown: 3000, venue: 3000, gallery: 3000 },
  },
};
```

### `config/assets.map.js`
Maps every required slot name from `docs/ASSETS.md` to a path under `assets/` (never `_private-reference/`).

## 5. Z-Index Map
| Layer | Z-Index | Notes |
| --- | --- | --- |
| Page background / base stage | `1` | Default flow |
| Section background textures | `1–2` | Linen / hero backdrop |
| Botanical floral overlays | `3–5` | Non-interactive (`pointer-events: none`) |
| Lace envelope back | `10` | Behind verse card |
| Verse card | `20` | Rises from pocket |
| Lace envelope front | `30` | Masks lower half of verse card |
| Interactive section controls | `40` | Scratch canvases, gallery buttons, links |
| Floating audio toggle | `900` | Fixed bottom-right with safe-area offset |
| Envelope Gate overlay | `1000` | Full `100dvh` overlay until opened |
| Gate flaps stack | `1001–1004` | Left, Right, Bottom, Top |
| Gate wax seal & prompt | `1005–1006` | Highest interactive element on load |
