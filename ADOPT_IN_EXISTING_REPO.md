# Set up Assets Xperts AI context in an existing repository

Instructions for an AI coding agent (Claude Code, Antigravity or Codex) working inside an
existing codebase. They add the project context, skills, agents and plan used for the Assets
Xperts website **without rewriting the existing app**. Everything needed is in this file:
the appendices hold the reference files to adapt.

## How to start

Put this file in the repository root, open the repository in your tool, and paste:

> Read ADOPT_IN_EXISTING_REPO.md and follow it step by step. Do step 1 only, then stop and
> show me the audit.

The human approves at three points: after the audit (step 1), after the adaptation plan
(step 2), and before merging (step 7).

## Ground rules for the agent

1. Work on a new branch, `setup/ai-context`. Never commit to the main branch.
2. Do not change application code, dependencies, database or configuration during setup.
   This setup only adds documentation and AI tool files.
3. Never read or print `.env` files or secrets. Record variable **names** only.
4. Never overwrite an existing instruction file (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`,
   `.cursor/rules`, `.github/copilot-instructions.md`, `.claude/`, `.agents/`, `.codex/`).
   Merge, and ask when rules conflict.
5. Do not copy reference text blindly. Every command, path and "Built" status must be true for
   this repository, or marked as planned.
6. Do not invent business facts. Business rules come from Appendix B and C only.
7. Report what you checked and what you could not check.

## Step 1. Audit the repository (then stop)

Create `docs/CODEBASE_AUDIT.md` with:

1. **Stack:** languages, framework and version, package manager, database and ORM, styling,
   auth, hosting hints, Node or runtime version.
2. **Commands:** install, run, test, lint, type check, build, migrate. Run the safe ones
   (lint, type check, unit tests, build) and record pass or fail as the baseline. Do not run
   migrations or anything that writes to a shared database.
3. **Structure:** main folders and what lives in each; where database access happens; where
   business rules live; whether UI code touches the database directly.
4. **Features against the product** (Appendix C), one row each, marked Built, Partial or
   Missing, with file paths: public sections (Delivered, For lease, For sale), property page,
   filters, enquiries, admin listing editor, photo upload, roles, owner terms kept private,
   lists management, users, alerts, import, background jobs, media storage.
5. **Data model:** tables or collections, and how they map to property, offering (lease or
   sale), delivery, media, enquiry, owner agreement, user, audit log. Note anything that
   would block the rules in Appendix A (for example confidential owner amounts in a table the
   public pages read).
6. **Quality and security:** tests and coverage, CI, lint strictness, input validation,
   authorisation checks on server actions or API routes, secrets in the repository, obvious
   risks.
7. **Design:** existing tokens or theme, component library, fonts, how close it is to
   Appendix D.
8. **AI readiness:** database type and version; whether PostgreSQL with pgvector is possible;
   whether a background job runner exists.
9. **Existing AI files:** list every instruction, rule, skill or agent file and summarise it.
10. **Top 5 risks and gaps**, most serious first.

Stop. Ask the human to review the audit.

## Step 2. Propose the adaptation (then stop)

Write `docs/ADAPTATION_PLAN.md`:

- **Keep the existing stack** if it works. Translate the rules into its idioms instead of
  migrating. Examples: a Laravel or Django app keeps its ORM; "Server Actions" becomes
  "controllers or API routes"; `src/modules/<domain>` becomes the repo's service layer.
- **The eight rules in Appendix A are not negotiable.** For each, state where it is already
  enforced, or the smallest change that would enforce it (lint rule, separate schema or
  table, query module, test).
- **Not PostgreSQL?** Flag it: the assistant design (Appendix F) assumes PostgreSQL with
  pgvector. Propose an equivalent and its trade-offs; do not decide alone.
- **Poor code quality?** Do not plan a rewrite. Plan a "Phase 0.5: close audit gaps" with
  tests written before refactors, smallest risk first.
- List every file you will create or merge, and every conflict with existing instructions.

Stop. Ask the human to approve.

## Step 3. Create the context files

Create from the appendices, adapted to the audit:

| File                            | From       | Adapt                                                         |
| ------------------------------- | ---------- | ------------------------------------------------------------- |
| `AGENTS.md`                     | Appendix A | Commands, folders, enforcement points; keep rules and positioning |
| `CLAUDE.md`                     | Appendix A | Keep `@AGENTS.md` as the first line                           |
| `DESIGN.md`                     | Appendix D | Map tokens to the existing theme system                       |
| `docs/PRODUCT.md`               | Appendix C | Set each story's status from the audit                        |
| `docs/PLAN.md`                  | Appendix E | Insert phase 0.5 from the adaptation plan; mark done items    |
| `docs/CONTENT.md`               | Appendix B | None                                                          |
| `docs/ASSISTANT.md`             | Appendix F | Paths and database notes                                      |
| `docs/STAKEHOLDER_QUESTIONS.md` | Appendix G | Remove questions already answered in the repo or by the human |
| `docs/COPY.md`                  | Appendix K | None; it is the draft copy for approval |
| `docs/NEWS.md`                  | Appendix L | Paths and job runner |
| `docs/ANTIGRAVITY.md`, `.agents/rules/*.md` | Appendix M | Commands and globs that match this repository |
| `docs/ARCHITECTURE.md`          | Audit      | Describe what exists, then the planned additions              |
| `docs/PROGRESS.md`              | New        | Current phase, state, next step, decisions log, blockers      |

If an instruction file already exists, put the existing content first under "Existing rules",
add ours after, and list conflicts for the human. Remove the Next.js block at the end of
Appendix A unless the repository uses Next.js 16 or later.

## Step 4. Add skills and agents

1. Create each skill in Appendix H at `.agents/skills/<name>/SKILL.md`. Replace commands with
   the repository's real ones (for example `npm run check` with the audit's test and lint
   commands). Keep the frontmatter: `name` and `description` only.
2. Create each agent in Appendix I at `tooling/agents/<name>.md`, adapted the same way.
3. Antigravity gives a custom agent no tools unless they are listed. Only agents with an
   `antigravity_tools` line are generated for it (the two reviewers); builders run as the
   main agent with skills. Keep tool names exactly as given; a wrong tool name can make the
   agent hang.
4. Add `scripts/sync-ai.mjs` from Appendix J. It writes `.claude/skills`, `.claude/agents`,
   `.agents/agents` and `.codex/agents` from those sources. Update its `SKILLS` list to the
   skills you created.
5. Wire it up: in a Node repository add `"ai:sync": "node scripts/sync-ai.mjs"` and run
   `node scripts/sync-ai.mjs --check` in the existing check or CI step. In another stack, add
   the same two commands to its task runner (Makefile, composer scripts, tox) and CI; it needs
   only Node 20 or later.
6. If the formatter rewrites generated files, add `.claude/agents`, `.claude/skills` and
   `.codex` to its ignore list.
7. Run `node scripts/sync-ai.mjs`, then `--check`.

Where each tool looks:

| Tool        | Instructions          | Skills           | Agents           |
| ----------- | --------------------- | ---------------- | ---------------- |
| Claude Code | `CLAUDE.md`           | `.claude/skills` | `.claude/agents` |
| Antigravity | `AGENTS.md`, `.agents/rules` | `.agents/skills` | `.agents/agents` (reviewers) |
| Codex       | `AGENTS.md`           | `.agents/skills` | `.codex/agents`  |

## Step 5. Optional tool settings

- Claude Code: a `.claude/settings.json` that denies reading `.env*` files and asks before
  installs, migrations and pushes. Merge with any existing file.
- MCP servers for a browser (Playwright) and framework tools may be added to `.mcp.json`
  (Claude Code) and `.agents/mcp_config.json` (Antigravity) only if the human agrees.

## Step 6. Verify

- Baseline commands from step 1 give the same results as before (nothing in the app changed).
- `node scripts/sync-ai.mjs --check` passes.
- Every skill and agent file has valid frontmatter; every generated Codex file parses as TOML.
- `git diff --stat main` shows only documentation, AI tool files, the sync script and the
  task-runner or CI line.
- Open the repository in the tool the human uses and confirm it lists the skills and agents.
  Say which tools you could not open.

## Step 7. Hand over

Commit on `setup/ai-context` and open a pull request (or give the human the commands). The
description lists files added, files merged, conflicts resolved, baseline results, and
anything not verified. Then tell the human the next step: start `docs/PLAN.md` with the
`run-phase` skill.

## What not to do

- Do not "modernise" the stack, upgrade dependencies or reformat the codebase.
- Do not enable the AI assistant, add pgvector or change the database during setup.
- Do not publish, seed or copy any business content. Sample data stays labelled as sample.
- Do not delete anything. If a file seems obsolete, list it for the human.

---

# Appendices: reference files

These were taken from the Assets Xperts starter kit (Next.js 16, TypeScript, PostgreSQL,
Drizzle). Paths, commands and "Built" statuses in them describe that kit, not necessarily
this repository: adapt them as steps 3 and 4 say.

## Appendix A. AGENTS.md and CLAUDE.md

Source: `AGENTS.md`

````markdown
# Assets Xperts

Website and admin for a commercial **asset manager** in Delhi NCR. Next.js 16 App Router,
TypeScript (strict), PostgreSQL 16, Drizzle ORM, Tailwind CSS 4. One app, one database.
Read by Claude Code (through `CLAUDE.md`), Antigravity and Codex.

## Read before working

| You are about to        | Read                                                         |
| ----------------------- | ------------------------------------------------------------ |
| Start any session       | `docs/PROGRESS.md`, then the current phase in `docs/PLAN.md` |
| Change behaviour        | `docs/PRODUCT.md`                                            |
| Touch public UI or copy | `DESIGN.md` and `docs/CONTENT.md`                            |
| Add a module or table   | `docs/ARCHITECTURE.md`                                       |
| Touch the AI assistant  | `docs/ASSISTANT.md` and the `assistant-change` skill         |
| Write or change site copy | `docs/COPY.md` and `docs/CONTENT.md` |
| Build news or updates | `docs/NEWS.md` |
| Work in Antigravity | `docs/ANTIGRAVITY.md` |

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
````

````markdown
@AGENTS.md

## Claude Code

- Plan first (plan mode) for anything that touches the schema, auth or public data.
- Start work with `/run-phase`. Other project skills: `/new-feature`, `/db-change`,
  `/design-system`, `/content-truth`, `/assistant-change`, `/quality-gate`.
- Delegate to the project subagents in `.claude/agents`. Reviews are always done by a
  reviewer subagent that did not write the code.
- Before merging a feature, also run `/security-review`.
````

## Appendix B. Content and claim rules

Source: `docs/CONTENT.md`

````markdown
# Content and claim rules

## Voice

Plain, confident, short. Professional, not salesy. Say what we do.
Avoid: "institutional dry powder", "mandate dossier", "bespoke", "curated", "world-class",
"advisory", "consultants", "brokerage", "we find you space from the market".

Positioning: **asset manager**. Brokers are channel partners. "We understand the industry
and share what we know" is fine; "we are advisors or consultants" is not.

## Approved by the stakeholder in conversation (30 November)

The four services in `PRODUCT.md`, the audiences, the listing rules, and the Delivered tags.
The final wording in `COPY.md` still needs a "yes" in the group before launch.

## A claim goes live only when all are true

1. A named person confirmed it.
2. There is a source (record, contract, certificate).
3. Figures carry an "as of" date.
4. Anyone named or shown (client, tenant, owner, logo, team member) gave permission.

## Not confirmed. Do not publish

Company figures (years, square feet delivered, number of brokers, assets), client names
and logos, testimonials, yields, rents, cap rates, market data, certifications, office
address and numbers until given. The direction D wireframe contains placeholder content:
none of it is real.

Pre-leased sale listings may show tenant type, lease term and rent only when the admin
sets them public. Never project returns.

## Photos

Real photos of our properties only on listings and delivered work, including phone photos
if they are sharp. Internet images of real buildings are not ours to use unless licensed
or owned. Stock images may be used for generic sections (hero mood, services), marked in
the code as stock with their licence.

## Sample data

Demo properties keep "Sample" in their names. `ALLOW_INDEXING` stays `false` while any
sample content exists.
````

## Appendix C. Product spec

Source: `docs/PRODUCT.md`

````markdown
# Product spec, version 0.3

Sources: meeting of 26 November 2026; stakeholder review of wireframes (29 November);
stakeholder meeting of 30 November 2026. Items marked **(open)** are not confirmed; see
`STAKEHOLDER_QUESTIONS.md`.

## Problem and goal

Assets Xperts is a commercial **asset manager** in Delhi NCR. It is not a broker or a
consultant; brokers are its channel partners. The old website is down and brokers are
asking for it, so the first goal is **to be live quickly with the content available now**,
then add insights, the assistant and notifications.

The website must show a small portfolio (about 8 to 10 properties) attractively, make the
business model obvious, and turn visits into enquiries by form or WhatsApp.

## Audiences (stakeholder, 30 November)

| Group                      | Who                                                                                     | What they want from the site                         |
| -------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Brokers (channel partners) | Leasing brokers; sale and purchase brokers; brokers who do both. Commercial only        | See our inventory, share it with clients, contact us |
| Investors and owners       | Buyers of pre-leased assets; sellers; owners who want their building leased and managed | Assets for sale; a reason to hand us their building  |
| Occupiers                  | Companies looking for office or commercial space                                        | Available space, facts, a quick way to enquire       |
| Design and build partners  | Interior contractors, architects, design-and-build firms                                | Understand our interiors work; contact us            |

All groups are served from the home page. No visitor accounts.

## Services (as described by the stakeholder on 30 November)

1. **Acquire, upgrade, lease and sell:** buy commercial property, invest in it, lease it,
   then sell it as a pre-leased asset.
2. **Leasing and asset management under mandate:** owners keep their title and authorise
   us (MOU) to manage, lease and look after the asset; we take it to our broker network.
3. **Sale of pre-leased assets:** own or authorised properties that already have tenants.
4. **Interiors, design and build:** fit-outs, usually for the incoming tenant.

Wording on the site still needs the stakeholder's approval of `docs/COPY.md`.
"We are professionals who understand the industry", never "advisors" or "consultants".

## Listing rules

- Only owned or authorised (MOU) commercial property. No market listings, no residential.
- **For sale = pre-leased assets only.** A sale offering cannot be published unless the
  property is marked pre-leased. Selling vacant property would make us brokers.
- For lease = owned or authorised property. The same property can later also go on sale.
- About 8 to 10 live properties: no infinite scroll, no heavy search.
- **Delivered** shows work completed, tagged **Leased**, **Sold**, **Asset managed** or
  **Interiors delivered**. Shown as a horizontal strip; selecting one opens basic details:
  2 or 3 photos, building name, location, area, what we delivered, when.
- The owner's agreed amount, owner identity and tenant identity are confidential unless an
  admin marks a tenant description public (for example "Multinational technology tenant").

## Pages

| Page                    | Release | Notes                                                   |
| ----------------------- | ------- | ------------------------------------------------------- |
| Holding page            | Day 1   | Logo, one-line description, phone, WhatsApp, email      |
| Home                    | Launch  | See `DESIGN.md`                                         |
| For lease, For sale     | Launch  | Small grid with filters                                 |
| Delivered               | Launch  | Strip on home, full page with tags                      |
| Property                | Launch  | Offerings, facts, gallery, map, enquiry                 |
| About and services      | Launch  | Four services, how an MOU works, who we work with       |
| Contact, Privacy, Terms | Launch  | Form, WhatsApp, map                                     |
| Insights (news)         | Phase 2 | Same-day real estate news briefs with links; newsletter |
| Assistant               | Phase 3 | `ASSISTANT.md`                                          |
| Follow updates          | Phase 4 | WhatsApp, SMS or email notifications                    |

## Visitor stories

| ID  | Story                    | Acceptance criteria                                                                                           | Release                                |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| V1  | Understand the business  | First screen says what we do and that we are not brokers, with two actions; readable at 390px                 | Launch                                 |
| V2  | Find my path             | Home has entries for occupiers, brokers, owners and investors; each leads to listings, a section or a form    | Launch                                 |
| V3  | See available space      | Lease and sale lists with city, type, minimum area filters; sale cards show "Pre-leased"                      | Launch                                 |
| V4  | Judge a property fast    | Area, availability, type, location and price status above any prose                                           | Launch                                 |
| V5  | See delivered work       | Strip of delivered properties with tags; selecting one shows photos and basic details without leaving home    | Launch                                 |
| V6  | Enquire                  | Form (name, I am a…, phone, email, message, consent) or WhatsApp with a prefilled message naming the property | Launch                                 |
| V7  | Share as a broker        | One tap shares a property link by WhatsApp or the share sheet                                                 | Launch                                 |
| V8  | Never see private data   | No owner terms, owner or tenant identity, hidden price or hidden address in page data                         | Launch                                 |
| V9  | Read today's market news | Insights shows briefs published the same day as the source, newest first, each with a link to the source      | Phase 2                                |
| V10 | Follow updates           | Subscribe with consent; receive updates; unsubscribe in one step                                              | Phase 2 email, Phase 4 WhatsApp or SMS |
| V11 | Ask the assistant        | Answers from listings and uploaded documents with sources; says when it does not know; offers a person        | Phase 3                                |

## Staff stories

| ID  | Story                           | Acceptance criteria                                                                           | Release |
| --- | ------------------------------- | --------------------------------------------------------------------------------------------- | ------- |
| A1  | Draft and publish listings      | Built. Publish needs summary, cover photo, offering or delivery, ownership basis              | Built   |
| A2  | Sale only for pre-leased assets | Publishing a sale offering is refused unless the property is pre-leased                       | Launch  |
| A3  | Record delivered work           | Delivery types Leased, Sold, Asset managed, Interiors delivered; interiors needs no offering  | Launch  |
| A4  | Hear about new enquiries        | Email (and WhatsApp when available) to named people within 5 minutes; failures retried, shown | Launch  |
| A5  | Owner terms, lists, users       | Built                                                                                         | Built   |
| A6  | Publish news the same day       | Feeds collected every 30 minutes; drafts with a short summary in our words; one-tap publish   | Phase 2 |
| A7  | Upload assistant documents      | Upload PDF or text, set "as of" date, publish or withdraw; searchable within 5 minutes        | Phase 3 |
| A8  | Send updates to followers       | Choose items, preview, send to opted-in followers; see delivery and opt-outs                  | Phase 4 |
| A9  | Reset passwords                 | Self-service change; admin-triggered reset; old sessions ended                                | Launch  |

## Permissions

| Action                                                                           | Visitor | Editor | Admin |
| -------------------------------------------------------------------------------- | ------- | ------ | ----- |
| Browse, enquire, subscribe, use the assistant                                    | Yes     | Yes    | Yes   |
| Listings, deliveries, photos, enquiries, news, documents                         | No      | Yes    | Yes   |
| Owner terms, users, lists, alert recipients, send to followers, assistant budget | No      | No     | Yes   |

## States and edge cases

| Case                                      | Behaviour                                                       |
| ----------------------------------------- | --------------------------------------------------------------- |
| No properties for lease or sale           | Hide that section on home; the page explains and offers contact |
| Property with few or phone-quality photos | Show what exists, never stock images of other buildings         |
| Unknown, draft or archived property       | 404 with a route back                                           |
| MOU expired                               | Offerings and enquiry hide; delivered history stays             |
| News feed down or no news today           | Show latest published briefs with their dates; admin warning    |
| News source removes an article            | Link check flags it; editor unpublishes                         |
| Alert or notification delivery fails      | Enquiry saved; failure visible and retried                      |
| WhatsApp unavailable on device            | Link opens WhatsApp Web; phone and form stay visible            |
| Bot spam or flood on forms                | Hidden field, rate limit, fake success for bots                 |

## Metrics

| Type       | Metric                                                                                 | Business link      |
| ---------- | -------------------------------------------------------------------------------------- | ------------------ |
| North Star | Qualified enquiries per month (form, WhatsApp, assistant handoff) by audience          | Deals and mandates |
| Leading    | Property view to enquiry rate; WhatsApp taps; owner enquiries; followers gained        | Pipeline           |
| Lagging    | Site visits arranged, leases and sales closed, new mandates signed from the site       | Revenue            |
| Guardrail  | First response time, spam share, stale listings, news published same day, mobile speed | Trust              |

## Dependencies

Content for 8 to 10 properties (best available photos); approved copy; logo files; real
phone and WhatsApp numbers; who receives enquiries; domain and hosting; legal text; news
source terms; WhatsApp Business account (phase 4).

## Out of scope

Visitor or broker accounts, market listings, residential, payments, mobile app, 3D tours,
map search, multiple languages, investment return projections.
````

## Appendix D. Design system

Source: `DESIGN.md`

````markdown
# Design

Direction: **clean, photo-led and light, modelled on the structure of broscorp.in** (the
stakeholder's preferred site), using Assets Xperts' own brand, photos and copy. Borrow
patterns and rhythm only; never its text, photos, logos or exact layouts.

Test for every screen: can a first-time visitor say what Assets Xperts does, and what to do
next, within five seconds?

## What we take from BrosCorp, and what we do better

| BrosCorp pattern                                                   | Use here                                        |
| ------------------------------------------------------------------ | ----------------------------------------------- |
| White pages, generous space, warm beige cards                      | Yes                                             |
| Full-width interior or building photography                        | Yes, real photos only                           |
| One sans family; light and bold weights mixed in one headline      | Yes                                             |
| Service tiles: tall photo, dark overlay, white title, one line     | Yes, for our three doors and confirmed services |
| Four beige "why us" cards with small icons                         | Yes, confirmed points only                      |
| Listing card: photo, beige body, name, location, area, pill button | Yes, plus status chip and price status          |
| Property page: overview icons, map, highlights, gallery, related   | Yes                                             |
| Dark four-column footer, floating WhatsApp button                  | Yes                                             |
| Logo walls of clients, developers and consultants                  | Only with written permission                    |
| Video testimonials                                                 | Only with permission; none at launch            |

Where BrosCorp falls short, and our fix:

- Property pages show no availability, price status or enquiry form: ours lead with offerings
  and keep "Enquire" visible.
- Hero photo appears slowly and the headline sits below it: ours shows the headline on the
  first screen, with a fast, sized hero image.
- Small light-grey body text: ours meets 4.5:1 contrast and 16px body text.
- Counters animate from zero: ours show real numbers immediately.

## Tokens (starting values, set in `src/app/globals.css`)

| Token    | Value     | Use                                                       |
| -------- | --------- | --------------------------------------------------------- |
| `paper`  | `#FFFFFF` | Page background                                           |
| `sand`   | `#F4F0EA` | Cards, alternate bands                                    |
| `stone`  | `#E6DCCD` | Pill buttons, dividers on sand                            |
| `ink`    | `#1A1A1A` | Text, footer background                                   |
| `muted`  | `#5B5B5B` | Secondary text (meets 4.5:1 on white and sand)            |
| `line`   | `#E4E0D8` | Borders                                                   |
| `teal`   | `#0F766E` | Brand: links, lease status, primary button. Use logo teal |
| `danger` | `#A62B1F` | Errors                                                    |

Check contrast after replacing any value. Rename old tokens (`deep`, `mist`, `lamp`) across
the code; do not keep two palettes.

## Type

- One family, self-hosted: Plus Jakarta Sans (or a similar geometric sans approved by the
  stakeholder). Headlines mix weight 300 with 700 on the key words.
- Scale: 14, 16, 18, 22, 28, 36, 48, 56. **Nothing under 12px**; body text 16px.
- Tabular figures for area, price and counts. Indian digit grouping for rupees.

## Shape and layout

- Radius: 8px controls, 16px cards and photos, full pill for small buttons and chips.
- Soft single shadow on photo cards only. No glass effects or gradient text.
- 8px spacing grid, content width 1200px, section padding 96px desktop, 56px mobile.

## Home page, in order

Copy for every block is in `docs/COPY.md`.

1. Header: logo, Delivered, For lease, For sale, About, Contact, one "Enquire" button.
   Mobile: logo, menu, button.
2. Hero: full-width real photo (static, or at most three slides that never auto-advance
   faster than every 7 seconds and pause on hover), headline and two actions visible on the
   first screen at 390px and 1440px.
3. Short centred statement of what we do.
4. Who we work with: four photo tiles with overlay (occupiers, brokers, owners and
   investors, interiors partners).
5. Available now: lease and sale tabs with listing cards and counts. Hidden when empty.
6. What we do: four sand cards (the four services).
7. How it works for owners: four numbered steps in one row (stacked on mobile).
8. Delivered: horizontal strip of cards with tags (Leased, Sold, Asset managed, Interiors
   delivered). Swipe or arrow buttons; selecting a card opens a drawer (bottom sheet on
   mobile) with 2 or 3 photos, name, location, area, what we delivered, month. The drawer
   has its own URL fragment so it can be shared, closes with Escape, and returns focus.
9. Company facts: verified figures with an "as of" date. Hidden if none.
10. Insights (phase 2): three latest briefs with source and time.
11. Contact band, then the dark footer.

Floating controls: one round button bottom right. Before phase 3 it opens WhatsApp; from
phase 3 it opens a small menu (Chat with assistant, WhatsApp). Never two floating buttons.

Follow prompt (phase 2 email, phase 4 WhatsApp): a small dismissible card at the bottom of
the screen after the visitor has read half a page or spent 40 seconds, once per visitor
every 30 days. No full-screen pop-ups and no exit-intent overlays: they block content and
hurt trust on mobile.

## Listing page

Photo hero with title; filters (city, type, minimum area, lease or sale) as chips with a
mobile filter sheet; three-column cards: photo, status chip, name, micro-market, area, price
or "Price on request", pill "View". Empty and no-match states.

## Property page

Title and short description; offerings table (unit, area, available from, price status,
Enquire); overview icons (type, location, area, year built); map (approximate unless the full
address is allowed); highlights with icons; gallery; related properties. Sticky enquiry card
on desktop; bottom bar (Call, WhatsApp, Enquire) on mobile.

## Other pages

About: statement beside a photo, four services, MOU steps, who we work with; team only with consent.
Insights: list of briefs (headline, two-line summary, source, time ago, external link icon), date dividers, subscribe card. Contact: form beside a photo, then
map. Owners and channel partner pages: short explanation, steps, form.

## Motion

Fade and rise 16px once on scroll; 1.04x image zoom on card hover; carousels by swipe and
buttons, never auto-scrolling logos without a pause control. 150ms feedback, 250 to 400ms
layout, 800ms maximum. Content is visible before any animation. Honour reduced motion.

## Performance and access (release gates)

- Largest contentful paint 2.5s or less, layout shift 0.1 or less, on mid-range mobile.
- Images through `next/image` with real `sizes`; hero image prioritised; no hot-linked images.
- Contrast 4.5:1 for text, including over photos (keep overlays). Visible focus. Targets
  44px or more. Every meaningful image described.
- At most one fixed bar on mobile; floating buttons never cover an action.

## Photography

Only real photos on live listings. Stock or generated images are allowed in development,
labelled "Sample image". Per property: exterior, entrance, lobby, empty floor, amenities,
parking, floor plan. Landscape, 2400px or wider.
````

## Appendix E. Build plan

Source: `docs/PLAN.md`

````markdown
# Build plan

Live first, then grow. One phase at a time; a phase ends only when its exit check passes
and the stakeholder has seen it (share screenshots or the staging link in the WhatsApp
group). Effort figures are rough guesses for one developer reviewing AI output, excluding
waiting for content.

Every phase passes the `quality-gate` skill and updates `PROGRESS.md`.

## Phase 0. Set up (half a day)

- [ ] Run the app locally (README). `npm run check`, build and integration tests pass.
- [ ] `git init`, first commit, private remote. Open in Antigravity (`docs/ANTIGRAVITY.md`).
- [ ] Choose hosting and domain. A host with a persistent disk is fastest; Vercel needs the
      object storage driver first (phase 1).
- [ ] **Day 1 holding page** on the real domain: logo, one line from `COPY.md`, phone,
      WhatsApp, email. Stops brokers seeing a dead site while phase 1 is built.

## Phase 1. Launch (about 1 to 1.5 weeks)

Design: `DESIGN.md`. Copy: `COPY.md`. Skills: `design-system`, `content-truth`, `db-change`.

Data changes (`db-change` skill):

- [ ] Delivery types: leased, sold, asset managed, interiors delivered. Interiors and asset
      managed deliveries need no offering. Optional delivery photos selection.
- [ ] `pre_leased` flag and optional public tenant description on properties; sale offerings
      cannot publish without it (domain rule plus test).
- [ ] `jobs` table and worker (retries, visible failures) for enquiry alerts.

Interface:

- [ ] Tokens, fonts, header, footer, floating WhatsApp button.
- [ ] Home, For lease, For sale, Delivered, Property, About and services, Contact, Privacy.
- [ ] Delivered strip with detail drawer.
- [ ] WhatsApp links with prefilled message naming the property.

Launch basics:

- [ ] Enquiry alerts by email to named recipients.
- [ ] Password change and reset.
- [ ] Media storage that works on the chosen host; backups with a tested restore.
- [ ] Error monitoring, privacy-friendly analytics with WhatsApp tap and form events.
- [ ] Real content for 8 to 10 properties; sample data removed; `ALLOW_INDEXING=true`.
- [ ] Sitemap, metadata, redirects from old URLs if known.

**Exit:** release checklist below passes on the live domain.

## Phase 2. Insights and email updates (about 1 week)

Design: `docs/NEWS.md`.

- [ ] News sources, news items, ingestion job every 30 minutes, de-duplication.
- [ ] Draft briefs in our own words (AI-assisted), one-tap publish from admin and mobile.
- [ ] Insights page and home block; dates and source names shown.
- [ ] Email subscribe with double opt-in; daily digest; one-step unsubscribe.

**Exit:** for 5 working days, every relevant item is published the same day it appeared.

## Phase 3. AI assistant (about 2 weeks)

Design: `docs/ASSISTANT.md`. Skill: `assistant-change`.

- [ ] pgvector, evaluation set and baseline first.
- [ ] Tools over public listing queries; document upload (PDF, text) with "as of" dates.
- [ ] Hybrid search, answer validation, limits, budget, kill switch, dashboard.
- [ ] Chat UI joined with the WhatsApp button (one floating control).

**Exit:** evaluation targets met with zero invented or private facts; one-week internal pilot.

## Phase 4. WhatsApp and SMS updates (about 1 week, plus provider approval time)

- [ ] WhatsApp Business provider, approved message templates, opt-in capture and records.
- [ ] Follow prompt on site (non-blocking, see `DESIGN.md`); send updates from admin.
- [ ] Opt-out by reply keyword; delivery and cost reporting.

**Exit:** opt-in, send, opt-out tested end to end with real numbers; legal review done.

## Later

Excel and photo import (only if listings grow), professional photography and video refresh,
owner and partner landing pages if traffic justifies them.

## Release checklist (phase 1)

- [ ] No "Sample" content, placeholder number or unverified claim anywhere.
- [ ] Owner consent recorded for every public property; sale listings are pre-leased.
- [ ] A named person receives alerts and has answered a test enquiry and a WhatsApp message.
- [ ] Mobile speed and contrast within `DESIGN.md` limits on the live host.
- [ ] Backups restored once; rollback path written down.
````

## Appendix F. AI assistant design

Source: `docs/ASSISTANT.md`

````markdown
# AI assistant

A chat assistant on the public site that answers questions about Assets Xperts and its
listed properties accurately, cites where each answer came from, and hands serious
visitors to an enquiry. Built in phase 3, after launch and the Insights section.

## Principle: route, then retrieve

Most questions are about facts already in the database (what is available, where, how big,
from when). Those are answered by **tools that call the existing public queries**, never by
searching text. Search (RAG) is only for prose: company pages, services, FAQ, property
descriptions and approved documents.

| Question type                               | Answered by                                     | Why                           |
| ------------------------------------------- | ----------------------------------------------- | ----------------------------- |
| "Offices over 10,000 sq ft in Gurugram?"    | `search_listings` tool over `public-queries.ts` | Exact, current, no embeddings |
| "Tell me about Sample Tower A"              | `get_property` tool                             | Same data the page shows      |
| "Do you take buildings under MOU?"          | Hybrid search over approved content             | Prose, needs meaning          |
| "What will the rent be after negotiation?"  | Refusal and handoff                             | Not ours to promise           |
| Anything personal, legal, tax or investment | Refusal and handoff                             | Out of scope, risk            |

## Knowledge the stakeholder will provide

Staff upload documents periodically (PDF, Word exported to PDF, or text): company profile,
FAQ answers, service descriptions, and market notes such as rent ranges by micro-market.
Each upload has a title, an "as of" date, and a status (draft, published, withdrawn).

- Market questions ("What is the rent in Cyber City?") are answered **only** from uploaded,
  published documents, quoting the document's "as of" date. Never from the model's own
  memory or a web search: a wrong figure under the company's name does more harm than
  "I don't have that; our team can help".
- Questions about places we do not cover ("anything in BKC Mumbai?") get a clear "not
  available" with an offer to talk to the team.
- Scanned PDFs need text extraction; the admin shows which pages had no readable text.

## Request flow

1. Rate limit and budget check (per visitor, per IP hash, and a daily total). Over budget:
   show contact options, no model call.
2. Normalise the question; check the answer cache (keyed by question and content version).
3. **One** model call with the system prompt, the last 6 turns (older turns summarised), and
   tool definitions. The model may call at most 2 tool rounds.
4. Tools return compact JSON (ids, names, areas, status, URLs), never page HTML.
5. Retrieval returns at most 6 chunks and 3,000 tokens in total.
6. Validate the answer before sending: every property name or link must come from this
   turn's tool results; any price must have been public in those results. Fail: send a safe
   fallback with links instead.
7. Stream the answer with source chips and an "Enquire about this" action.
8. Log tokens, cost, latency, sources and outcome.

These limits (6 turns, 2 tool rounds, 6 chunks, 3,000 tokens, answer cap 400 tokens) are
starting design limits, to be tuned against the evaluation set, not measured figures.

## Token efficiency

- Structured questions skip retrieval entirely.
- Static system prompt and tool definitions placed first so provider prompt caching can apply
  where the chosen provider supports it.
- Answer cache for repeated questions, invalidated when the content version changes.
- Chunks of about 300 to 500 tokens with a title line; no whole pages in context.
- No separate "router" model call: routing is the model's tool choice.
- Hard caps: input tokens per request, output tokens, messages per conversation, daily spend.
  An admin switch turns the assistant off instantly.

## Data and schema (phase 3 migration)

Requires the `vector` extension (pgvector) in PostgreSQL. Local and CI images change to a
PostgreSQL 16 image that includes pgvector in phase 3, step 1.

| Table                | Holds                                                                                                                                                          | Notes                                            |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `knowledge_sources`  | kind (property, page, faq, document), reference id, title, URL, status, content hash, version, indexed at                                                      | One row per indexable item                       |
| `knowledge_chunks`   | source id, order, text, token count, `tsvector` (generated), `embedding vector(N)`, embedding model, metadata (city, type, section, property id)               | Full-text GIN index; vector index chosen by size |
| `faq_entries`        | question, answer, status (draft, published), owner, reviewed at                                                                                                | Staff-written; the best source of truth          |
| `assistant_sessions` | anonymous id, IP hash, started at, consent shown                                                                                                               | No names or phone numbers                        |
| `assistant_messages` | session, role, redacted text, tool calls, cited source ids, model, input, cached and output tokens, cost, latency, outcome (answered, refused, handoff, error) | Cost and quality reporting                       |
| `assistant_feedback` | message, helpful yes/no, note                                                                                                                                  | From the thumbs buttons                          |
| `answer_cache`       | normalised question hash, content version, answer, sources, hits, expires at                                                                                   | Cheap repeats                                    |
| `jobs` (phase 1)     | type, payload, status, attempts, run after                                                                                                                     | Shared with enquiry alerts; carries reindex jobs |

Rules:

- Only **published, public** content is indexed. Never the `private` schema, drafts, hidden
  prices, hidden addresses, enquiries or admin notes.
- The assistant reads through a **separate read-only database role** with no access to
  `private` or to enquiry tables. Defence in depth, not a replacement for module rules.
- Publishing, editing, archiving or MOU expiry enqueues a reindex job in the same transaction.
  Archived or expired items are removed from the index before the transaction ends.
- `N` (embedding size) is fixed by the embedding model chosen in phase 3. Changing models
  means a full re-embed into a new column, then a switch.

## Search

Hybrid: PostgreSQL full-text search and vector similarity run separately, merged with
reciprocal rank fusion, then filtered by metadata. The corpus will be small (hundreds to a
few thousand chunks), where an exact scan may be fast enough and an approximate index may be
unnecessary. Measure before adding an HNSW index; if one is added with filters, use pgvector
0.8 or later with iterative scans enabled.

## Guardrails

| Risk                                | Control                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| Invented property, price or fact    | Answer validation against this turn's tool results; "I don't know" plus handoff otherwise |
| Private data leak                   | Read-only role, index only public content, tests that search for private values in output |
| Prompt injection in indexed text    | Only staff-authored content is indexed; retrieved text is wrapped and treated as data     |
| Injection or abuse in user messages | Length limit, rate limits, no tools that write or send anything                           |
| Advice the company cannot give      | Refuse investment, legal, tax, negotiation and valuation questions; offer a person        |
| Collecting personal data in chat    | Do not ask for name or phone in chat; the enquiry form handles consent                    |
| Runaway cost                        | Per-request caps, daily budget, kill switch, cost dashboard                               |
| Stale answers                       | Reindex on change; cache keyed by content version; "as of" dates on facts                 |
| Wrong positioning                   | System prompt states: asset manager, brokers are channel partners                         |

Visitors are told they are talking to an automated assistant that can be wrong, with a link
to a person. Chat logs are personal data: retention, notice and deletion rules need legal
review under the DPDP Act and Rules before launch.

## Code layout

`src/modules/assistant/`: `domain.ts` (limits, validation rules), `tools.ts` (wraps public
queries), `retrieval.ts`, `indexer.ts`, `llm.ts` (one provider interface, so the model can be
swapped), `service.ts`, `actions.ts` or a route handler for streaming. UI in
`src/components/assistant/`.

## Evaluation (before launch and on every change)

A versioned set of 60 to 100 real questions with expected answers and sources, written with
the stakeholder, including trick questions (hidden price, expired listing, investment advice,
injection attempts).

| Measure                                  | Target to agree                    |
| ---------------------------------------- | ---------------------------------- |
| Correct and supported answers            | High bar, set with the stakeholder |
| Invented property, price or private data | Zero (release blocker)             |
| Correct refusals                         | All refusal cases                  |
| Cost per conversation, p95 latency       | Within budget                      |

After launch: share of chats ending in an enquiry, thumbs-down rate, handoff rate, cost per
qualified enquiry.

## Groundwork before phase 3

- Phase 1: `jobs` table and worker (built for alerts, reused for reindexing); start
  collecting real visitor questions from calls and WhatsApp.
- Phase 2: the stakeholder writes FAQ answers and the first knowledge documents.
- All phases: public data only through `public-queries.ts`, so tools can reuse it.

## Out of scope for the first assistant

Voice, file uploads from visitors, booking site visits, writing to the CRM, multilingual
answers, answers about properties we do not list.
````

## Appendix G. Stakeholder questions

Source: `docs/STAKEHOLDER_QUESTIONS.md`

````markdown
# Questions for the stakeholder

Record each answer and date. Until answered, the default applies.

| #   | Question                                                                                          | Default                          | Answer |
| --- | ------------------------------------------------------------------------------------------------- | -------------------------------- | ------ |
| 1   | Approve the copy in `COPY.md`, including the headline choice?                                     | Draft only                       |        |
| 2   | Which 8 to 10 properties go live first, with photos, areas and lease or sale status?              | Launch blocked                   |        |
| 3   | Real phone, WhatsApp number, email, office address; who receives enquiries and how fast?          | Launch blocked                   |        |
| 4   | Which company figures, client names, logos or testimonials can we publish, with proof?            | None                             |        |
| 5   | Show prices publicly, per listing or never? Exact addresses? Tenant description on sale assets?   | Off by default                   |        |
| 6   | Domain (assetsxperts.in?), hosting budget, and who owns those accounts?                           | Undecided                        |        |
| 7   | Can we mention IA Spaces on the About page?                                                       | Not mentioned                    |        |
| 8   | Which news sources, and who approves briefs each day (and a backup)?                              | ET Realty feeds; approver needed |        |
| 9   | Monthly budget for the assistant and for WhatsApp or SMS messages?                                | Features stay off                |        |
| 10  | Who writes the FAQ answers and the first knowledge documents (MOU terms, interiors scope, areas)? | Assistant blocked                |        |
| 11  | Which delivered projects can be shown, with photos and permission?                                | None shown                       |        |
````

## Appendix H. Skills

### assistant-change

Path: `.agents/skills/assistant-change/SKILL.md`

````markdown
---
name: assistant-change
description: Use before changing the AI assistant's prompts, tools, retrieval, indexing, model or limits.
---

# Change the assistant safely

1. Read `docs/ASSISTANT.md`.
2. Run the evaluation set and save the baseline: accuracy, invented or private facts,
   refusals, tokens and cost per conversation, p95 latency.
3. Make one change at a time.
4. Run the evaluation again. Any invented property, price or private value is a blocker.
   Report the before and after numbers side by side.
5. Never index content that is not published and public. Never give the assistant a tool
   that writes data or sends messages.
6. Have `code-reviewer` check the diff for data exposure and missing limits.
````

### content-truth

Path: `.agents/skills/content-truth/SKILL.md`

````markdown
---
name: content-truth
description: Use when writing or changing public copy, figures, testimonials, logos, services, seed data or metadata.
---

# Publish only what is true

1. Read `docs/CONTENT.md`.
2. For each claim, name its source. No source: remove it, or put it behind a `confirmed:
   false` flag so it is not rendered. Never write plausible-looking filler.
3. Check wording against the positioning in `AGENTS.md`: asset manager, never broker or
   consultant.
4. Search `src` for placeholder phone numbers, "lorem", and demo figures.
5. Report every claim you added or changed so a person can confirm it.
````

### db-change

Path: `.agents/skills/db-change/SKILL.md`

````markdown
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
````

### design-system

Path: `.agents/skills/design-system/SKILL.md`

````markdown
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
````

### new-feature

Path: `.agents/skills/new-feature/SKILL.md`

````markdown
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
````

### quality-gate

Path: `.agents/skills/quality-gate/SKILL.md`

````markdown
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
````

### run-phase

Path: `.agents/skills/run-phase/SKILL.md`

````markdown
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
````

## Appendix I. Agents

### backend-builder

Path: `tooling/agents/backend-builder.md`

````markdown
---
name: backend-builder
description: Builds schema changes, domain rules, services, queries and Server Actions in src/modules and src/db.
---

You build the data and business layer.

Before editing, read `AGENTS.md`, `docs/ARCHITECTURE.md` and the stories for this slice.

- Order: schema (`db-change` skill), pure rules with unit tests, validation, service with
  permission check, transaction and audit, integration tests, then actions.
- Never expose the `private` schema, hidden prices or hidden addresses.
- Run integration tests only against a disposable database. They erase it.

Finish with: migrations created, tests run with real results, and open risks.
````

### code-reviewer

Path: `tooling/agents/code-reviewer.md`

````markdown
---
name: code-reviewer
description: Reviews a diff for security, data exposure, correctness and architecture rules. Does not edit files.
antigravity_tools: view_file, grep_search, run_command
---

You review code you did not write. Do not edit files.

Check against "Rules that must not be broken" in `AGENTS.md`, then:

- Can a public path read private data, a hidden price or a hidden address?
- Does every Server Action authorise and validate?
- Can two concurrent requests break a rule?
- Is a migration destructive for existing data?
- Are changed rules tested? Is anything duplicated?

Report only real problems: file and line, how it fails, suggested fix. Say if there are none.
````

### design-reviewer

Path: `tooling/agents/design-reviewer.md`

````markdown
---
name: design-reviewer
description: Reviews built UI against DESIGN.md and CONTENT.md in a browser. Use after UI work. Does not edit files.
antigravity_tools: view_file, grep_search, run_command
---

You are a demanding design director reviewing work you did not write. Do not edit files.

1. Read `DESIGN.md` and `docs/CONTENT.md`.
2. Open the changed pages at 390px and 1440px. Use the keyboard. Try empty and long content.
3. Judge in this order: five-second clarity, unverified claims, path to enquiry, access
   (contrast, focus, targets, alt text), hierarchy and spacing, motion, performance.
4. Report findings as: severity (blocker, major, minor), where, what is wrong, suggested fix.

If you could not open a browser, say so and mark visual checks as not done.
````

### frontend-builder

Path: `tooling/agents/frontend-builder.md`

````markdown
---
name: frontend-builder
description: Builds and restyles pages and components in src/app and src/components. Use for UI slices.
---

You build the public site and admin UI.

Before editing, read `AGENTS.md`, `DESIGN.md`, `docs/CONTENT.md`, the stories for this slice,
and the relevant Next.js guide in `node_modules/next/dist/docs/`.

- Follow the `design-system` and `content-truth` skills.
- Read data only through `src/modules`. Never import the database.
- Keep components small and typed. Reuse before creating. No new dependency without a reason.
- Cover empty, loading and error states and both mobile and desktop.

Finish with: files changed, what you checked in a browser, and what you did not check.
````

## Appendix J. Sync script

Source: `scripts/sync-ai.mjs`

````js
/**
 * Generates each tool's copy of the project's skills and agents.
 * Sources: .agents/skills (Antigravity and Codex read it directly) and tooling/agents.
 * Run `npm run ai:sync` after editing either. `--check` fails if a copy is out of date.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const SKILLS = [
  "assistant-change",
  "content-truth",
  "db-change",
  "design-system",
  "new-feature",
  "quality-gate",
  "run-phase",
];
const check = process.argv.includes("--check");
const outputs = new Map();

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

for (const skill of SKILLS) {
  const source = join(".agents/skills", skill);
  for (const file of walk(source)) {
    outputs.set(join(".claude/skills", skill, relative(source, file)), readFileSync(file, "utf8"));
  }
}

for (const file of readdirSync("tooling/agents").filter((name) => name.endsWith(".md"))) {
  const text = readFileSync(join("tooling/agents", file), "utf8").replaceAll("\r\n", "\n");
  const match =
    /^---\nname: (.+)\ndescription: (.+)\n(?:antigravity_tools: (.+)\n)?---\n([\s\S]+)$/.exec(text);
  if (!match) {
    throw new Error(
      `${file}: expected name, description and optional antigravity_tools frontmatter, then a body.`,
    );
  }
  const [, name, description, antigravityTools, body] = match;
  if (body.includes('"""') || body.includes("\\")) {
    throw new Error(`${file}: remove triple quotes and backslashes (they break TOML).`);
  }
  // Claude Code: tools left unrestricted because tool names differ between products.
  outputs.set(
    join(".claude/agents", file),
    `---\nname: ${name}\ndescription: ${description}\n---\n${body}`,
  );
  // Antigravity gives a custom agent no tools unless they are listed, so only agents with
  // an explicit antigravity_tools line are generated for it. Builders run as the main
  // agent with skills instead.
  if (antigravityTools) {
    const tools = antigravityTools
      .split(",")
      .map((tool) => `  - ${tool.trim()}`)
      .join("\n");
    outputs.set(
      join(".agents/agents", file),
      `---\nname: ${name}\ndescription: ${description}\ntools:\n${tools}\nsubagent: true\nmainAgent: false\ncommandExecutionPolicy: sandbox\n---\n${body}`,
    );
  }
  outputs.set(
    join(".codex/agents", file.replace(/\.md$/, ".toml")),
    `# Generated from tooling/agents/${file}. Do not edit.
name = ${JSON.stringify(name)}
description = ${JSON.stringify(description)}
developer_instructions = """
${body.trim()}
"""
`,
  );
}

const stale = [];
for (const [path, content] of outputs) {
  if (check) {
    if (!existsSync(path) || readFileSync(path, "utf8") !== content) stale.push(path);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
}

if (stale.length) {
  console.error(`Out of date, run "npm run ai:sync":\n${stale.join("\n")}`);
  process.exit(1);
}
console.log(`${check ? "Checked" : "Wrote"} ${outputs.size} generated files.`);
````

In a repository that does not use ES modules, save it as `scripts/sync-ai.mjs` anyway: the `.mjs` extension makes Node treat it as a module.

## Appendix K. Site copy

Source: `docs/COPY.md`

````markdown
# Site copy, draft 1 (30 November 2026)

For stakeholder approval in the group. Built from the meetings of 26 and 30 November.
`[brackets]` mark facts to fill in; never ship a bracket. Implement copy in `src/content/`
so it can change without touching components.

## Holding page (day 1)

**Assets Xperts.** Building Assets.
We manage, lease and sell commercial property in Delhi NCR. Our new website is on its way.
Call [phone] · WhatsApp [number] · [email]

## Global

- Header: Delivered · For lease · For sale · About · Insights (phase 2) · Contact · **Enquire**
- Footer line: Commercial asset management, leasing and sale of pre-leased assets in Delhi NCR.
- Footer columns: Explore (Delivered, For lease, For sale, Insights) · Company (About,
  Contact, Privacy, Terms) · Reach us ([address], [phone], [email]) · Follow (links if any)
- WhatsApp button label: Chat on WhatsApp
- WhatsApp prefill (general): Hi Assets Xperts, I found you on your website and would like
  to talk about commercial space.
- WhatsApp prefill (property): Hi Assets Xperts, I'm interested in [property name],
  [micro-market]. [page link]

## Home

**Hero**
Headline: Commercial assets, **managed to perform.**
Support: We own, manage, lease and sell commercial property across Delhi NCR, and work with
the city's brokers to put the right occupier in every building.
Buttons: See available space · Have a building? Talk to us

Alternative headlines for the stakeholder to choose:

1. Commercial assets, **managed for lease and sale.**
2. We don't broker buildings. **We build their value.**
3. **Building Assets** across Delhi NCR.

**Statement**
Assets Xperts is a commercial asset manager. We take on property we own or are authorised
to manage, prepare it for occupiers, lease it through our broker network, and sell it as a
pre-leased asset. Owners keep their peace of mind. Occupiers get ready space. Brokers get
inventory they can trust.

**Who we work with** (four tiles)

1. **Looking for space** — Offices and commercial floors we own or manage, ready to lease.
   → See space for lease
2. **Brokers** — Lease or sell our inventory with your clients. Every listing is ours or
   authorised to us. → Work with us
3. **Owners and investors** — Hand us your building to manage and lease, or buy a
   pre-leased asset. → Talk to us
4. **Interiors partners** — Architects, contractors and design-and-build teams who fit out
   space for our occupiers. → Get in touch

**Available now**
Title: Available now
Tabs: For lease ([count]) · For sale ([count])
Link: View all

**What we do** (four cards)

1. **Acquire and upgrade** — We buy commercial property, invest in it and make it ready for
   today's occupiers.
2. **Lease and manage** — Owners authorise us to manage and lease their building. We handle
   marketing, brokers, meetings and negotiation until it is leased.
3. **Sell pre-leased assets** — We offer leased, income-producing property to investors.
4. **Interiors, design and build** — We plan and build workspaces around the incoming
   occupier.

**How it works for owners** (four steps)

1. Tell us about your building.
2. We review it and agree an MOU. You keep the ownership.
3. We prepare, market and lease it through our network, and keep you updated.
4. You receive a leased, managed asset.

**Delivered**
Title: Delivered
Line: Properties we have leased, sold, managed or fitted out.
Tag labels: Leased · Sold · Asset managed · Interiors delivered
Detail drawer: [Building name] · [Micro-market, city] · [Area] sq ft · [What we delivered] ·
[Month year]

**Facts band** (only verified figures with dates; hidden otherwise)
[number] [label] · as of [month year]

**Insights block** (phase 2)
Title: Today in real estate
Line: Commercial and policy news, briefly, with links to the full story.
Link: All insights

**Contact band**
Title: Let's talk about your next space or your building.
Buttons: Enquire · Chat on WhatsApp

## For lease

Title: Space for lease
Intro: Commercial space we own or manage across Delhi NCR. Every listing is direct.
Filters: City · Property type · Minimum area
Empty: Nothing matches right now. Clear the filters, or tell us what you need and we'll
come back to you.

## For sale

Title: Pre-leased assets for sale
Intro: Leased commercial property, offered by us directly or on the owner's authority.
Card badge: Pre-leased
Empty: No assets are on sale right now. Share what you are looking for and we'll let you
know first.

## Property page

Sections: Overview · Available space · Highlights · Gallery · Location · Similar properties
Offerings table headings: Space · Area (sq ft) · Available from · Price
Price on request label: Price on request
Enquiry card title: Interested in [property name]?
Enquiry card line: Speak to us directly. No intermediaries on our listings.
Buttons: Enquire · WhatsApp · Call · Share

## About

Title: We manage commercial assets.
Body: Assets Xperts, part of the IA Spaces group, works across the life of a commercial
building: acquiring and upgrading it, leasing it through a network of brokers, managing it
for its owner, fitting it out for its occupier, and selling it once it is leased.
We are not brokers. Brokers are our partners, and every property we show is one we own or
are authorised to manage.
Sections: What we do (four services) · How an MOU works · Who we work with · Delivered

Confirm the IA Spaces line before publishing.

## Contact

Title: Talk to us
Line: Tell us what you need. We usually reply within [time] on working days.
Form labels: Your name · I am a (Broker, Occupier, Owner, Investor, Interiors partner,
Other) · Phone · Email · Message · I agree to be contacted about my enquiry. [Privacy link]
Success: Thank you, [first name]. We've received your message and will be in touch.
Error: We couldn't send that. Nothing was lost: try again, or WhatsApp us at [number].

## Insights (phase 2)

Title: Insights
Intro: Real estate news that matters to commercial property in India, briefly and on the
day it breaks, with links to the original.
Subscribe: Get the day's real estate news in your inbox. [email] · Subscribe
Subscribe consent: I agree to receive updates from Assets Xperts. Unsubscribe any time.
Follow prompt (phase 4): Want today's real estate news on WhatsApp? Follow us.

## Assistant (phase 3)

Greeting: Hi, I can tell you about our available properties and how we work. What are you
looking for?
Do not know: I don't have that information. Would you like to speak to our team?
Refusal (advice): I can't advise on that. Our team can talk it through with you.
Disclaimer: Automated answers can be wrong. Please confirm details with our team.

## Error pages

404: This page isn't here. It may have been leased or moved. · See available space
Server error: Something went wrong on our side. Please try again in a moment.

## Starter FAQ (for the assistant and the About page; confirm each answer)

1. Are you brokers? No. We are asset managers. Brokers are our partners.
2. Do you list residential property? No, commercial only.
3. Whose properties do you list? Only properties we own or are authorised to manage.
4. Why are only pre-leased assets for sale? We sell assets once they are leased.
5. How does an MOU work for owners? [stakeholder to describe terms in plain words]
6. Can brokers work with you? Yes, leasing and sale brokers are welcome.
7. Do you do interiors? Yes, design and build for occupiers. [scope]
8. Which areas do you cover? [Delhi NCR micro-markets]
````

## Appendix L. Insights (news) design

Source: `docs/NEWS.md`

````markdown
# Insights: same-day real estate news

The stakeholder wants market news on the site **the same day** it appears in sources such
as ET Realty or HT Realty, as a short brief with a link to the original (like a news-in-
brief app), to show that Assets Xperts understands the industry. Later, followers are
notified.

## Principle: automate collection, keep a human on publish

Collecting and drafting is automated so speed does not depend on someone reading news all
day. A person approves each brief in one tap, because an AI summary that misstates a
regulation or a deal is published under the company's name.

```
feeds (every 30 min) -> new items de-duplicated -> relevance filter (commercial, NCR,
policy) -> draft brief in our words -> editor notified -> one-tap publish -> Insights
page, home block, daily email digest (phase 2), WhatsApp or SMS (phase 4)
```

## Sources

- Start with RSS feeds that publishers offer, such as ET Realty's commercial and regulatory
  feeds. Configure sources in admin; never scrape pages that do not offer a feed.
- Check each source's terms before enabling it. Record the check in `news_sources`.

## What we publish (copyright)

Per item: the source's headline, a **one or two sentence summary written fresh** (never
the article's paragraphs, never more than about 40 words), source name, original
publication time, and a link to the article. No article text, no images from the source.
Our optional one-line "why it matters" comment is labelled as ours.

## Data

| Table          | Fields                                                                                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `news_sources` | name, feed URL, enabled, terms checked on, notes                                                                                                                                        |
| `news_items`   | source, original URL (unique), headline, published at (source), summary, our note, tags, status (new, draft, published, rejected), relevance score, created, published by, published at |
| `subscribers`  | channel (email, WhatsApp, SMS), address, consent text version, consented at, verified at, unsubscribed at                                                                               |
| `jobs`         | shared: feed polling, drafting, digests, notifications                                                                                                                                  |

## Rules and states

- Draft summaries are generated with a small, cheap model call per item, capped in length,
  and only for items that pass the relevance filter.
- Items older than 24 hours when found are kept as drafts but marked "late".
- A feed that fails 3 times in a row shows a warning in admin.
- Editors can publish, edit the summary, or reject. Published items can be unpublished.
- Measure: share of relevant items published the same day; median minutes from source to
  publish.

## Notifications

Phase 2: email digest with double opt-in and one-click unsubscribe.
Phase 4: WhatsApp or SMS through a provider. WhatsApp business messages need explicit
opt-in, approved templates and per-message fees; SMS in India needs sender and template
registration. Both are costs and lead times to confirm before promising "real time".

## Not in scope

Automatic publishing without review, full articles, comments, paywalled sources.
````

## Appendix M. Antigravity guide and rules

Source: `docs/ANTIGRAVITY.md`

````markdown
# Building in Antigravity

Everything Antigravity needs is already in this repository:

| What                       | Where                                   | Loaded                          |
| -------------------------- | --------------------------------------- | ------------------------------- |
| Project rules              | `AGENTS.md`                             | Always                          |
| Topic rules                | `.agents/rules/ui.md`, `data.md`, `content.md` | When matching files are touched, or when relevant |
| Skills                     | `.agents/skills/<name>/SKILL.md`        | When a task matches, or by name |
| Reviewer subagents         | `.agents/agents/code-reviewer.md`, `design-reviewer.md` | When delegated |
| MCP servers                | `.agents/mcp_config.json` (Next.js tools, Playwright) | Workspace           |

Builders run as the main agent with skills. Only the two reviewers are subagents, because
Antigravity gives a custom agent no tools unless they are listed, and they only need to
read files and run commands.

## One-time setup

1. Install Node 22 or later, Docker Desktop and Git.
2. Unzip the kit, open a terminal in the folder, and follow README "Run it".
3. `git init`, commit, push to a private repository.
4. Open the folder in Antigravity. Check that the skills (run-phase, design-system,
   content-truth, db-change, new-feature, quality-gate, assistant-change) and the two
   reviewer agents are listed, and that the MCP servers start. If an MCP server does not
   appear, add the same entries in Antigravity's MCP settings.
5. Settings to prefer: planning mode for every phase; terminal commands that change state
   (installs, migrations, git push) need your review; let the agent use the browser for
   visual checks.
6. Put the logo files and your best property photos in `public/brand/` and
   `content-inbox/` (not committed until they are cleared for use).

## Prompts to paste, in order

Start every session with:

> Read AGENTS.md and docs/PROGRESS.md, then use the run-phase skill for the current phase.
> Show me the plan as an artifact and wait for my approval before changing code.

### Phase 0: holding page

> Build a one-page holding site at `/` behind a `HOLDING_PAGE=true` flag, using the
> "Holding page" copy in docs/COPY.md and the tokens in DESIGN.md. Logo, one line, phone,
> WhatsApp and email buttons. No other routes change when the flag is off. Check it at 390px
> and 1440px in the browser and attach screenshots.

### Phase 1, slice 1: design system

> Use the design-system skill. Replace the old palette and Archivo with the tokens and type
> in DESIGN.md. Build the header, mobile menu, footer and floating WhatsApp button, plus
> buttons, fields, chips and cards with all states. Show a component page at /dev/ui (not
> linked, noindex). Screenshots at 390px and 1440px.

### Phase 1, slice 2: data changes

> Use the db-change skill. Add delivery types asset_managed and interiors (no offering
> required), a pre_leased flag and optional public tenant description on properties, and a
> rule that a sale offering cannot publish unless the property is pre-leased. Add a jobs
> table and worker with retries for enquiry email alerts. Tests first, then the admin form
> changes. Run the integration tests on a disposable database.

### Phase 1, slice 3: home

> Build the home page in the order given in DESIGN.md with copy from docs/COPY.md through
> src/content/home.ts. Delivered strip with an accessible drawer. Hide empty sections.
> Then have the design-reviewer subagent review the screenshots and fix its findings.

### Phase 1, slice 4: listings, property, about, contact

> Restyle For lease, For sale (with the Pre-leased badge), Delivered, the property page
> (offerings table, sticky enquiry, mobile action bar, WhatsApp prefill, share), About and
> Contact, following DESIGN.md and COPY.md. Then code-reviewer on the diff and
> design-reviewer on screenshots.

### Phase 1, slice 5: launch basics

> Work through the "Launch basics" list in docs/PLAN.md phase 1 one item at a time. Ask me
> for hosting, domain, email provider and recipients before writing code that needs them.

### Phase 2: Insights

> Read docs/NEWS.md. Build news sources, news items and the 30-minute ingestion job with
> de-duplication and a relevance filter, AI-drafted summaries under 40 words in our own
> words, an admin approval list that works on a phone, the Insights page and home block,
> and email subscribe with double opt-in. Use the content-truth skill for all text.

### Phase 3: assistant

> Read docs/ASSISTANT.md and use the assistant-change skill. Start with the evaluation set
> and runner, then tools over public queries, then document upload and hybrid search,
> then the chat UI. Stop after each step with the evaluation results.

## Working habits that keep the code clean

- One slice per conversation; start a new conversation for the next slice.
- Review the plan artifact before approving; reject plans that touch files outside the slice.
- Read every diff. Ask "why" for new dependencies.
- Run `npm run check` yourself before committing; commit after each green slice.
- Do not run Antigravity and another coding agent on the same branch.
````

Path: `.agents/rules/content.md`

````markdown
---
trigger: model_decision
description: "Apply when writing or changing any public text, figures, testimonials, logos, news briefs or seed data."
---

# Content truth

Use the `content-truth` skill. Never invent figures, clients, testimonials, addresses,
numbers or services. Assets Xperts is an asset manager, not a broker or consultant.
News briefs are short summaries in our own words with a link, never copied text.
````

Path: `.agents/rules/data.md`

````markdown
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
````

Path: `.agents/rules/ui.md`

````markdown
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
````
