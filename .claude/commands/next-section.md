# /next-section Workflow

Pick the next unblocked task from `docs/PROGRESS.md` and build it end-to-end.

1. Read `AGENTS.md` and `docs/PROGRESS.md` to identify the next pending deliverable in the current phase.
2. Confirm no License Gate or spec blocker prevents starting. If blocked, stop and report the blocker.
3. Follow `.claude/agents/builder.md` and `.claude/skills/add-section/SKILL.md` to implement the section/module.
4. Run `.claude/skills/verify-section/SKILL.md` (including `verify-assets`) against the implementation.
5. Update `docs/PROGRESS.md` (move item to Done, update Next) and `docs/DECISIONS.md` if any non-trivial choice was made.
