---
name: db-change
description: Use when adding or changing database tables, columns, indexes or constraints in this project.
---

# Change the database safely

1. State the user need and which queries will read the new data.
2. Choose the shape:
   - A new option the business picks from: a row in a lookup table, no migration.
   - A new optional specification: an attribute definition, no migration.
   - Something filtered, sorted, constrained or joined: a real column or table.
   - Confidential owner or deal data: `src/db/schema/private.ts`, used only by agreements.
3. Edit `src/db/schema/`. Add constraints (`check`, `unique`, foreign key with an explicit
   `onDelete`) and an index for every new foreign key or filter.
4. Run `npm run db:generate`. Read the SQL. For a populated table, never drop or rename in
   the same release that stops using a column: add, backfill, switch, then remove.
5. Run `npm run db:migrate`, update `scripts/seed.ts` if needed.
6. Add or extend an integration test, then run
   `TEST_DATABASE_URL=<disposable db> npm run test:integration`.
7. If public pages read the data, add it explicitly in `public-queries.ts` and confirm that
   nothing hidden or private is selected.
