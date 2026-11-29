# /update-context Workflow

Synchronize project documentation after completing work or changing requirements.

1. Review recent changes and test outcomes.
2. If a spec or asset requirement changed, update `docs/PRD.md`, `docs/ARCHITECTURE.md`, or `docs/ASSETS.md` first.
3. Append any non-trivial architectural or product choices to `docs/DECISIONS.md`.
4. Update `docs/PROGRESS.md` (Done, Next, Blocked, Open Questions) so it remains the single accurate status file.
5. Verify `AGENTS.md` stays under 150 lines and does not duplicate `docs/`.
