# Assets Xperts

Website and admin for a commercial **asset manager** in Delhi NCR. Next.js 16 App Router,
TypeScript (strict), PostgreSQL 16, Drizzle ORM, Tailwind CSS 4. One app, one database.
Read by Claude Code (through `CLAUDE.md`), Antigravity and Codex.

## Read before working

| You are about to          | Read                                                         |
| ------------------------- | ------------------------------------------------------------ |
| Start any session         | `docs/PROGRESS.md`, then the current phase in `docs/PLAN.md` |
| Change behaviour          | `docs/PRODUCT.md`                                            |
| Touch public UI or copy   | `DESIGN.md` and `docs/CONTENT.md`                            |
| Add a module or table     | `docs/ARCHITECTURE.md`                                       |
| Touch the AI assistant    | `docs/ASSISTANT.md` and the `assistant-change` skill         |
| Write or change site copy | `docs/COPY.md` and `docs/CONTENT.md`                         |
| Build news or updates     | `docs/NEWS.md`                                               |
| Work in Antigravity       | `docs/ANTIGRAVITY.md`                                        |

## Positioning (do not drift)

Assets Xperts manages commercial assets. It is **not** a broker or a real estate consultant.
Brokers are channel partners who help lease and sell. Never write "advisory", "consultants",
"brokerage" or "we find you space from the market".

## Commands

| Task                                        | Command                                                     |
| ------------------------------------------- | ----------------------------------------------------------- |
| Run locally                                 | `docker compose up -d`, then `npm run dev`                  |
| Quality gate, run before saying "done"      | `npm run check`                                             |
| Database tests (disposable database only)   | `TEST_DATABASE_URL=... npm run test:integration`            |
| Production build                            | `npm run build`                                             |
| New migration after editing `src/db/schema` | `npm run db:generate`, review the SQL, `npm run db:migrate` |
| Copy skills and agents to each tool         | `npm run ai:sync`                                           |

## Where things go

- `src/app`, `src/components`: UI only. They never import `@/db` or `drizzle-orm`.
- `src/modules/<domain>`: business logic. `service.ts` writes, `*-queries.ts` reads,
  `actions.ts` Server Actions, `validation.ts` Zod schemas, `domain.ts` pure rules.
- `src/db/schema`: tables. `private.ts` holds confidential owner terms.
- `.agents/skills` and `tooling/agents`: the source of truth for skills and agents. Edit
  there, then run `npm run ai:sync`. Never edit the generated copies.

## Rules that must not be broken

1. Confidential owner terms (`private` schema) are read only in `src/modules/agreements`,
   for admins only. They never appear in public output, logs or audit detail.
2. Public data is read only through `src/modules/listings/public-queries.ts`, which selects
   columns explicitly. Hidden prices and addresses are removed server-side.
3. Every Server Action authorises itself and validates every input with Zod. Page or layout
   checks are not a security boundary.
4. Writes that affect a listing lock the property row, keep publish rules true and record an
   audit entry in the same transaction.
5. Only owned or MOU-controlled commercial property is listed. Sale listings are
   pre-leased assets only. No third-party listings. No residential.
6. Schema changes go through generated migrations. Never edit an applied migration.
7. No new dependency without saying why. No `any`, no disabled lint rules to get green.
8. Never invent business facts: figures, years, areas, prices, yields, clients, logos,
   testimonials, certifications, addresses, phone numbers or services. Follow
   `docs/CONTENT.md`. Demo data stays labelled as demo.

## How to work

- One phase at a time, one vertical slice at a time. Stop at each phase's exit check.
- Ask when a requirement is missing. Do not fill the gap with an assumption.
- Update `docs/PROGRESS.md` before ending a session.

## Done means

`npm run check` and `npm run build` pass; changed rules have tests; database changes pass
the integration tests; UI changes are checked in a browser at 390px and 1440px, by keyboard,
with empty and error states. Report anything you did not check.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
