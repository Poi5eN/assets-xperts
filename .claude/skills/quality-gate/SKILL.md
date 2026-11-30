---
name: quality-gate
description: Use before declaring any change complete, committing, or opening a pull request.
---

# Quality gate

Run every step and report real output. A step that was not run is reported as not run.

1. `npm run check`
2. `npm run build`
3. If anything under `src/db`, `src/modules` or `drizzle` changed:
   `TEST_DATABASE_URL=<disposable db> npm run test:integration`
4. If UI changed: open the pages in a browser at 390px and 1440px. Check keyboard use, focus
   visibility, empty and error states, and the console.
5. Review the diff:
   - Does any public path read private data, hidden prices or hidden addresses?
   - Does every new Server Action authorise and validate?
   - Can two concurrent requests break a rule?
   - Is anything duplicated that already exists in `src/modules/shared` or `src/components/ui`?
