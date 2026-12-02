# Progress

The next session starts here. Keep it short.

## Current phase

Phases 0 through 4 application code, migrations, tests, and browser visual verification are complete.

## State of the code

- **Design system & public site (Phase 1):** `DESIGN.md` tokens (`paper`, `sand`, `stone`, `ink`, `teal`, `Plus Jakarta Sans Variable`), official `assets-xperts-logo.svg`, BrosCorp-inspired calm editorial home + Wireframe C scannable property catalog (`/lease`, `/sale`, `/delivered` with 4-outcome filter pills and accessible detail drawer, `/properties/[slug]`, `/about`, `/contact`, `/privacy`), `HOLDING_PAGE=true` support, `preLeased` + `publicTenantSummary` rule on sale listings, `jobs` background queue, self-service password change in `/admin`.
- **Insights & email updates (Phase 2):** `news_sources`, `news_items`, `subscribers` (`0002` migration); RSS/Atom ingest & commercial NCR scorer; <=40-word brief synthesizer; `/insights`, `/insights/verify`, `/insights/unsubscribe`, `/admin/insights`, and homepage `"Today in real estate"` block (renders once briefs are published).
- **Grounded AI assistant (Phase 3):** `pgvector` schema (`0003` migration), hybrid FTS + vector RRF search, strict PII redaction & prompt-injection/advice refusal guardrails, `searchListingsTool`/`getPropertyTool` scoped strictly to public columns, single bottom-right unified `FloatingAssistantControl`, and `/admin/assistant` (kill switch, daily budget, FAQs, knowledge docs).
- **WhatsApp & SMS updates (Phase 4):** `broadcasts` + `broadcast_deliveries` (`0004` migration), DPDP opt-in `FollowPrompt`, `/api/notifications/opt-out` (`STOP`/`UNSUBSCRIBE` webhook), and `/admin/updates` broadcast composer & sandbox audit log.

## Verification

- `npm run check`: Prettier, ESLint (`--max-warnings=0`), Next typegen + `tsc --noEmit`, and 23/23 unit tests pass.
- `npm run test:integration`: 19/19 integration tests pass against `pgvector/pgvector:pg16`.
- `npm run build`: 29 routes build cleanly (`next build --webpack`).
- Browser check at `1440×900` & `390×844`: verified clean rendering, zero console/500 errors, zero horizontal overflow, clean `<select>` controls (`44px` height), and functional AI assistant Q&A.

## Decisions log

| Date       | Decision                                                                        |
| ---------- | ------------------------------------------------------------------------------- |
| 2026-11-29 | Backend and admin kept: staff publish without a developer                       |
| 2026-11-29 | Reuse 0.1 code; BrosCorp-style structure with our own brand                     |
| 2026-11-29 | Position as asset manager; brokers are channel partners                         |
| 2026-11-30 | Go live fast with available content; photography later                          |
| 2026-11-30 | Sale listings are pre-leased assets only; Delivered has four tags               |
| 2026-11-30 | Audiences: brokers, investors and owners, occupiers, interiors partners         |
| 2026-11-30 | Order after launch: Insights (news), assistant, WhatsApp or SMS updates         |
| 2026-11-30 | Assistant answers from listings and uploaded documents only, never the open web |
| 2026-11-30 | Keep build scripts on `next --webpack` for Node 25 compatibility                |

## Not verified or blocked (Launch & Stakeholder Items)

- Stakeholder answers (`STAKEHOLDER_QUESTIONS.md`: live phone, WhatsApp number, email, domain/hosting, RSS feed permissions).
- Replace `Sample` demo properties/photos with 8–10 real listings, configure SMTP/WhatsApp/SMS webhook env vars (`WHATSAPP_WEBHOOK_URL`, `SMS_WEBHOOK_URL`, `EMAIL_WEBHOOK_URL`), and set `ALLOW_INDEXING=true` before go-live.
