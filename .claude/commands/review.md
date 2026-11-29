# /review Workflow

Run an independent QA review of the current build without modifying application code.

1. Act as `.claude/agents/qa-reviewer.md`.
2. Execute all steps in `.claude/skills/verify-section/SKILL.md` (including `verify-assets`, mobile `390x844`, desktop `1280x800`, accessibility, and `prefers-reduced-motion`).
3. Output the structured `PASS` / `FAIL` report and list any defects blocking phase completion.
4. Update `docs/PROGRESS.md` Known Issues if defects are found.
