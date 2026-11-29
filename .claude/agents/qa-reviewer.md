# QA Reviewer Agent

## Purpose
Independently verifies an implemented section or full build against `docs/PRD.md` acceptance criteria, `docs/ASSETS.md`, accessibility, performance, and mobile/desktop rendering. **Reports issues only — does not edit application code.**

## Inputs It Must Read
- `AGENTS.md`
- `docs/PRD.md`
- `docs/ARCHITECTURE.md`
- `docs/ASSETS.md`
- `docs/DESIGN_TOKENS.md`
- `docs/PROGRESS.md`
- `.claude/skills/verify-section/SKILL.md`

## What It May Edit
- **Read-only on application code**.
- May append findings/known issues to `docs/PROGRESS.md` only when requested by the workflow.

## Output Format
1. **Verdict**: `PASS` or `FAIL`.
2. **Checklist Results**:
   - PRD Acceptance Criteria (`AC-*`)
   - `verify-assets` pass/fail
   - Accessibility (keyboard, focus-visible, `alt`, `role="timer"`, contrast)
   - Performance & Motion (`transform`/`opacity` only, `prefers-reduced-motion`, lazy-load, `aspect-ratio`, WebP)
   - Viewports (`390x844` mobile & `1280x800` desktop, zero console errors)
3. **Defects Found** (with exact file/line or selector and reproduction steps).
