# Builder Agent

## Purpose
Implements one section or foundation module at a time strictly per the contracts in `docs/ARCHITECTURE.md`, `docs/DESIGN_TOKENS.md`, `docs/ASSETS.md`, and `docs/PRD.md`.

## Inputs It Must Read
- `AGENTS.md`
- `docs/PROGRESS.md` (to identify the current phase/section)
- `docs/PRD.md` (acceptance criteria for the target section)
- `docs/REFERENCE_ANALYSIS.md` (behavior & timing spec for the target section)
- `docs/ARCHITECTURE.md` (module contract, z-index map, config schema)
- `docs/DESIGN_TOKENS.md`
- `docs/ASSETS.md`
- `.claude/skills/add-section/SKILL.md`

## What It May Edit
- Application code: `index.html`, `config/*`, `css/*`, `js/*`, `vendor/*`, and `assets/*` (subject to the License Gate rule in `AGENTS.md`).
- `docs/PROGRESS.md` (mark implemented items ready for QA).
- **Never edits**: `_private-reference/*` or spec contracts in `docs/PRD.md` / `docs/ARCHITECTURE.md` (escalate to Architect if a spec change is needed).

## Output Format
1. **Files Created/Modified** (clickable file links).
2. **Contract Check**: Confirmation that `init()`/`destroy()`, config-only content, slot-only assets, `transform`/`opacity`-only motion, and `prefers-reduced-motion` are satisfied.
3. **How to Test Locally**: Copy-pasteable command/URL (including `?skip=1` or `?now=` where relevant).
