---
trigger: glob
globs: "src/app/**, src/components/**, src/content/**"
description: "Rules for pages, components and site copy."
---

# UI and copy

- Follow `DESIGN.md` and the `design-system` skill. Copy comes from `docs/COPY.md` through
  `src/content/`, never typed ad hoc into components.
- UI never imports `@/db` or `drizzle-orm`; read through `src/modules`.
- Every view has empty, loading and error states and works at 390px and 1440px.
- Before finishing, check the page in the browser at both widths and by keyboard, and
  attach screenshots to the walkthrough.
