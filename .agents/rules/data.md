---
trigger: glob
globs: "src/db/**, src/modules/**, drizzle/**"
description: "Rules for schema, business logic and Server Actions."
---

# Data and business rules

- Use the `db-change` skill for any schema change; never edit an applied migration.
- Confidential owner terms (`private` schema) stay inside `src/modules/agreements`.
- Public reads go only through `src/modules/listings/public-queries.ts`.
- Every Server Action authorises and validates with Zod. Listing writes lock the property
  row, keep publish rules true and write an audit entry in one transaction.
- Sale offerings publish only for pre-leased properties.
- Integration tests erase their database: only run them against a disposable one.
