---
name: run-phase
description: Use at the start of a build session or when asked to continue, build the next step or run a phase of the plan.
---

# Run the current phase

1. Read `docs/PROGRESS.md`, the current phase in `docs/PLAN.md`, and the stories it names in
   `docs/PRODUCT.md`.
2. List the slices left in the phase, what you need from a person, and what you will not do.
   Wait for approval before editing code.
3. Build one slice. In Claude Code or Codex, delegate to `backend-builder` or
   `frontend-builder` when it helps. In Antigravity, build as the main agent with the
   `design-system`, `db-change` and `new-feature` skills.
4. Have `code-reviewer` (and `design-reviewer` for UI) review the slice. Reviewers did not
   write it. Fix findings or record why not.
5. Run the `quality-gate` skill.
6. Tick the box in `PLAN.md`, update `PROGRESS.md`, and report what passed, failed and was
   not checked.
7. Stop at the phase exit check. Do not start the next phase unasked.
