---
name: add-section
description: Procedure to implement a single wedding invitation section strictly per project contracts.
---

# Add Section Skill

## Purpose
Guide the Builder to implement one section cleanly, modularly, and without duplicating config or asset paths.

## Inputs It Must Read
- `AGENTS.md`
- `docs/PRD.md` (target section's `AC-*`)
- `docs/REFERENCE_ANALYSIS.md` (target section's behavior & timings)
- `docs/ARCHITECTURE.md` (section module contract, z-index map, config schema)
- `docs/DESIGN_TOKENS.md`
- `docs/ASSETS.md`

## What It May Edit
- `index.html` (add section mount container if needed)
- `config/invitation.config.js` / `config/assets.map.js` (only if new schema keys/slots are already approved in `docs/ARCHITECTURE.md` / `docs/ASSETS.md`)
- `css/<section>.css`
- `js/sections/<section>.js`
- `js/main.js` (register section `init(ctx)`)

## Procedure
1. **Check Assets First**: Confirm all required slots for the section exist in `config/assets.map.js` and `assets/` (never `_private-reference/`).
2. **HTML Mount**: Add a semantic `<section id="..." class="...">` (or gate overlay) in `index.html` with minimal skeleton markup; populate text/images from `ctx.config` and `ctx.assets` inside `init(ctx)`.
3. **Scoped CSS (`css/<section>.css`)**:
   - Use tokens from `css/tokens.css` (`var(--color-*)`, `var(--font-*)`, `var(--ease-*)`).
   - Animate only `transform` and `opacity`.
   - Include `@media (prefers-reduced-motion: reduce)` fallback.
   - Use `aspect-ratio` on media containers to prevent layout shift.
4. **Module JS (`js/sections/<section>.js`)**:
   - Export `init(ctx)` and `destroy()`.
   - Store listeners, timers, and GSAP/ScrollTrigger instances for clean teardown in `destroy()`.
   - Check `ctx.reducedMotion` before registering non-essential animations.
5. **Accessibility**: Use real `<button>`s, descriptive `alt` text, `:focus-visible` styles, and `loading="lazy"` for below-the-fold images/iframes.

## Output Format
- List of created/edited files.
- Confirmation of `init()`/`destroy()` and config/slot compliance.
- Local verification URL/steps.
