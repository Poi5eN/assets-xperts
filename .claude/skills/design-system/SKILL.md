---
name: design-system
description: Use when creating or restyling any page or component, choosing colours, type, spacing or motion.
---

# Build to the design system

1. Read `DESIGN.md`. It overrides any general design skill or personal taste.
2. Reuse before creating: check `src/components/ui` and `src/app/globals.css`.
3. Use tokens only. No raw hex values or one-off spacing in components.
4. Give each component default, hover, focus, pressed, disabled, loading and error states,
   and each data view empty and error states.
5. Prefer Server Components. Add `"use client"` only for interaction, as low as possible.
6. Check at 390px, 768px and 1440px, by keyboard, with reduced motion, with long text, with
   zero, one and many items.
7. Before finishing, list the five weakest visual details and fix them.

Reject: gradient text, glass blur, text under 12px, floating widgets over actions, animated
counters, hot-linked design-tool images, copy that is not in `src/content` or the database.
