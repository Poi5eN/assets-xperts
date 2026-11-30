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
