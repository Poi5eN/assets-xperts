# Build plan

Live first, then grow. One phase at a time; a phase ends only when its exit check passes
and the stakeholder has seen it (share screenshots or the staging link in the WhatsApp
group). Effort figures are rough guesses for one developer reviewing AI output, excluding
waiting for content.

Every phase passes the `quality-gate` skill and updates `PROGRESS.md`.

## Phase 0. Set up (half a day)

- [x] Run the app locally (README). `npm run check`, build and integration tests pass.
- [ ] `git init`, first commit, private remote. Open in Antigravity (`docs/ANTIGRAVITY.md`). (Held back intentionally so project stays clean to move into existing repo.)
- [ ] Choose hosting and domain. A host with a persistent disk is fastest; Vercel needs the
      object storage driver first (phase 1).
- [x] **Day 1 holding page** on the real domain: logo, one line from `COPY.md`, phone,
      WhatsApp, email (`HOLDING_PAGE=true` mode implemented in home page).

## Phase 1. Launch (about 1 to 1.5 weeks)

Design: `DESIGN.md`. Copy: `COPY.md`. Skills: `design-system`, `content-truth`, `db-change`.

Data changes (`db-change` skill):

- [x] Delivery types: leased, sold, asset managed, interiors delivered. Interiors and asset
      managed deliveries need no offering. Optional delivery photos selection.
- [x] `pre_leased` flag and optional public tenant description on properties; sale offerings
      cannot publish without it (domain rule plus test).
- [x] `jobs` table and worker (retries, visible failures) for enquiry alerts.

Interface:

- [x] Tokens, fonts, header, footer, floating WhatsApp button.
- [x] Home, For lease, For sale, Delivered (4-outcome filter pills), Property, About and services, Contact, Privacy.
- [x] Delivered strip with detail drawer.
- [x] WhatsApp links with prefilled message naming the property.

Launch basics:

- [x] Enquiry alerts job queued transactionally (live email/webhook transport ready to plug in).
- [x] Self-service password change implemented (revokes other active sessions). Email reset flow requires SMTP/email provider keys.
- [ ] Media storage that works on the chosen host; backups with a tested restore.
- [ ] Error monitoring, privacy-friendly analytics with WhatsApp tap and form events.
- [ ] Real content for 8 to 10 properties; sample data removed; `ALLOW_INDEXING=true`.
- [x] Sitemap, metadata, robots; redirects from old URLs if known.

**Exit:** release checklist below passes on the live domain.

## Phase 2. Insights and email updates (about 1 week)

Design: `docs/NEWS.md`.

- [x] News sources, news items, RSS/Atom polling & de-duplication (30-min cron endpoint/manual trigger in admin).
- [x] Draft briefs (<=40 words + commercial NCR relevance score), one-tap publish from `/admin/insights`.
- [x] Insights page and home block; dates and source names shown.
- [x] Email subscribe with double opt-in (`/insights/verify`); one-step unsubscribe (`/insights/unsubscribe`).

**Exit:** for 5 working days, every relevant item is published the same day it appeared.

## Phase 3. AI assistant (about 2 weeks)

Design: `docs/ASSISTANT.md`. Skill: `assistant-change`.

- [x] pgvector, evaluation unit/integration tests and baseline guardrails.
- [x] Tools over public listing queries; knowledge document ingest with "as of" dates & FAQs.
- [x] Hybrid FTS + pgvector RRF search, link/privacy validation, limits, token/cost budget, kill switch, `/admin/assistant`.
- [x] Chat UI unified with the WhatsApp button (one floating bottom-right control).

**Exit:** evaluation targets met with zero invented or private facts; one-week internal pilot.

## Phase 4. WhatsApp and SMS updates (about 1 week, plus provider approval time)

- [x] Opt-in capture and DPDP consent records (`subscribers`), `broadcasts` + `broadcast_deliveries` job pipeline (connect live `WHATSAPP_WEBHOOK_URL` / `SMS_WEBHOOK_URL` on host).
- [x] Non-blocking Follow prompt on site (`FollowPrompt`); send updates & inspect history from `/admin/updates`.
- [x] Opt-out by reply keyword (`/api/notifications/opt-out`); delivery and failure counts recorded.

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
