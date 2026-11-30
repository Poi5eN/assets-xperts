# Architecture

A modular monolith: one Next.js app and one PostgreSQL database. There is no separate backend
service. Server Components read and Server Actions write, both through domain modules.
Split a service out only when something needs its own scaling or runtime (for example video
processing). The AI assistant (phase 3, `docs/ASSISTANT.md`) starts as a module in this app
with a background worker for indexing; it moves out only if its load or runtime demands it.

```
app / components  ->  modules  ->  db  ->  PostgreSQL
                       |-> media storage driver (local disk today)
```

ESLint enforces that UI code cannot import the database and that only the agreements module
can import the private schema.

## Data model

| Table                                                 | Holds                                | Why it is shaped this way                          |
| ----------------------------------------------------- | ------------------------------------ | -------------------------------------------------- |
| `properties`                                          | The physical asset and publish state | One row per building, whatever happens to it       |
| `offerings`                                           | Lease or sale of a unit or the whole | Many per property; lease and sale can coexist      |
| `deliveries`                                          | Completed lease or sale              | History; drives Delivered; one per offering        |
| `property_media`                                      | Photos                               | Ordered; database guarantees one cover             |
| `property_types`, `locations`                         | Business lists                       | New entries need no deployment                     |
| `attribute_definitions` + `properties.attributes`     | Optional specifications              | New fields without migrations, typed by definition |
| `private.owner_agreements`                            | Owned or MOU basis, owner amount     | Isolated schema, admin only                        |
| `enquiries`                                           | Leads and follow-up                  | `first_responded_at` supports response metrics     |
| `users`, `sessions`, `rate_limit_events`, `audit_log` | Access and accountability            |                                                    |

A property does not have a "section". Sections are derived:

- **For lease / sale**: published, MOU date valid, has an open offering of that kind.
- **Delivered**: published and has a public delivery.

So a half-leased tower can appear in both For lease and Delivered without duplication.

## Decisions and when to revisit

| Decision                                 | Reason                                                     | Revisit when                                                              |
| ---------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------- |
| Drizzle ORM                              | SQL-shaped, explicit column selection, readable migrations | Team strongly prefers Prisma                                              |
| Own session auth (scrypt, hashed tokens) | Two roles, few staff, no external identity service         | SSO, many users or 2FA: adopt a maintained auth library                   |
| Roles in code (`auth/policy.ts`)         | Two roles                                                  | Per-property or custom roles are needed                                   |
| Dynamic rendering, no caching            | Correct by default at low traffic; unpublish is immediate  | Page latency or database load shows up: add caching with tag invalidation |
| Local disk media                         | Zero setup                                                 | Before serverless or multi-instance hosting                               |
| Area stored in sq ft                     | One unit for filtering                                     | Sq metre input is requested: convert at the edge                          |
| SQL filtering, no search engine          | Tens to hundreds of listings                               | Free-text search across thousands                                         |
| Rate limits in Postgres                  | No extra infrastructure                                    | High public traffic                                                       |

## Known limits

- Photos only; no video or document uploads yet.
- Lists and users can be added but not renamed or deleted in the admin.
- Photo order cannot be changed apart from choosing the cover.
- Audit entries are stored but have no screen.
- Resized public photos can stay cached by the image optimiser for a few hours after
  unpublishing; the page itself disappears immediately.
- Sign-in limits can be abused to lock one email out for 15 minutes, and the per-address
  limit relies on a trusted proxy.
- One database role. For defence in depth, give a public read role no access to `private`.

## Planned additions

| Phase | Addition                                                                                                        |
| ----- | --------------------------------------------------------------------------------------------------------------- |
| 1     | Delivery types (asset managed, interiors), pre-leased flag, `jobs` table and worker, media storage for the host |
| 2     | `news_sources`, `news_items`, `subscribers`; feed polling and digest jobs                                       |
| 3     | pgvector, knowledge documents and chunks, assistant tables, read-only assistant role                            |
| 4     | WhatsApp or SMS provider adapter, message templates, opt-in records                                             |
