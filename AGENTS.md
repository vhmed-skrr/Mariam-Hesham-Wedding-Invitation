# AGENTS.md — Champagne Lace Wedding Invitation

Single source of truth for all agents working on this repository. Keep this file short (<150 lines); link to `docs/` rather than duplicating specs.

## Mission
Build a single-page, mobile-first luxury wedding invitation website matching the structure, motion design, and UX of the Champagne Lace reference, with all content and assets cleanly decoupled for reuse.

## Hard Rules
1. **No copied code or hotlinked assets**: Reverse-engineer behavior, timing, and UX only. Never copy reference source verbatim or hotlink external URLs.
2. **License Gate**: **[PENDING — awaiting owner answer A or B]**.
   - Option A: Owner has rights to `assets.zip` -> place files in `/assets/`.
   - Option B: Keep `assets.zip` in `_private-reference/` (gitignored, never deployed) for measurement only; fill `/assets/` slots with original generated/placeholder assets of exact size and alpha.
   - Regardless of A or B, `album-1..4` and `song.mp3` are always placeholders until the owner supplies personal files.
3. **No build step**: Pure `index.html`, `/css`, `/js` (ES modules), `/config`, `/assets`, `/vendor`. GSAP + ScrollTrigger pinned to an exact version and vendored locally in `/vendor/gsap/`.
4. **Single-source config & assets**:
   - All text/dates/URLs/venue/verse/gallery metadata live in `config/invitation.config.js`.
   - All asset paths live in `config/assets.map.js`. Sections reference slot names only, never hardcoded filenames.
5. **Performance & Motion**:
   - Animate only `transform` and `opacity` (plus `clip-path` only if GPU-safe, prefer `transform`/`opacity`).
   - Honor `prefers-reduced-motion: reduce` with a clean non-animated fallback.
   - Images in WebP; preload only Gate + Hero assets; `loading="lazy"` below the fold; explicit `aspect-ratio` to prevent CLS.
6. **Accessibility**: Real `<button>` elements, keyboard operable, descriptive `alt` text, visible `:focus-visible`, `role="timer"` for countdown (no chatty `aria-live`).
7. **Mobile-first**: Designed for WhatsApp in-app mobile browsers (`100dvh`, `env(safe-area-inset-*)`).
8. **Dev query params**: `?skip=1` (skip envelope gate and pacing locks), `?pace=off` (disable pacing locks only), `?now=<ISO>` (override current clock for countdown testing).
9. **No client-side persistence**: No client-side persistence of any kind (`localStorage`, `sessionStorage`, `IndexedDB`, cookies, Cache API, service workers, tracking). Every page load behaves as a first visit. State lives in memory only.

## File Map
- `docs/PRD.md` — Scope, section list, per-section acceptance criteria, v1 non-goals.
- `docs/REFERENCE_ANALYSIS.md` — Reverse-engineered behavior, layer stack, timings, and scroll mechanics.
- `docs/ARCHITECTURE.md` — Folder structure, section module contracts (`init()`/`destroy()`), config schemas, z-index map.
- `docs/ASSETS.md` — Asset slot contract (exact px dimensions, format, alpha, z-layer, status).
- `docs/DESIGN_TOKENS.md` — Palette, typography, spacing, radii, shadows, motion durations/easings.
- `docs/DECISIONS.md` — Append-only Architecture Decision Records (ADRs).
- `docs/PROGRESS.md` — Current phase, done/next/blocked, known issues, open questions.

## Working Agreement
- **Spec before code**: Update `docs/PRD.md`, `docs/ARCHITECTURE.md`, or `docs/ASSETS.md` before changing implementation contracts.
- **One section at a time**: Follow `.claude/skills/add-section/SKILL.md` and verify with `.claude/skills/verify-section/SKILL.md`.
- **Update context**: After every task, update `docs/PROGRESS.md`; log non-trivial decisions in `docs/DECISIONS.md`.
- **Beginner-friendly communication**: Explain non-obvious technical decisions briefly and provide copy-pasteable commands.

## Definition of Done (v1)
- All 5 phases in `docs/PROGRESS.md` complete and verified.
- `verify-assets` passes: every slot in `docs/ASSETS.md` exists, matches size/alpha, is WebP (or MP3 for audio), and zero `_private-reference/` references exist in code or deployable folders.
- Passes mobile (`390x844`) and desktop (`1280x800`) visual, interaction, accessibility, and `prefers-reduced-motion` checks with zero console errors.
