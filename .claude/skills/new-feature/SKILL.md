---
name: new-feature
description: Use when starting a new feature, page or admin capability in this project, before writing code.
---

# Build one vertical slice

## 1. Agree the spec (stop here until the user confirms)

Write, and add to `docs/PRODUCT.md`: user story; acceptance criteria; roles allowed; empty,
loading and error states; edge cases; dependencies; out of scope; the metric it should move
and one guardrail. Ask about anything unknown. Do not assume.

## 2. Build in this order

1. Schema (use the `db-change` skill).
2. Pure rules in `domain.ts` with unit tests.
3. `validation.ts`, then `service.ts` (permission, transaction, audit) with integration tests.
4. `actions.ts`: authorise, validate, call the service.
5. UI in `src/components` and `src/app`, following `DESIGN.md`.

## 3. Finish

Run the `quality-gate` skill and report what passed, what failed and what was not checked.
