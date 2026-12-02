# Assets Xperts — Complete Platform Guide & Admin Playbook

This guide covers every page on the site, how data flows through the platform, how your team manages properties, news insights, the AI assistant, and WhatsApp/SMS updates, and every command needed to run and test the application.

---

## 1. Public Site Map (Visitor & Partner Navigation)

| URL                     | Who it is for                                       | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                     | Everyone (first impression)                         | Full-viewport hero banner (fills `100dvh` with the navbar), positioning statement, **Who we work with** (4 constituency tiles), **Available now** tabbed listings (`For lease` / `For sale`), **What we do** (4 capabilities), **How it works for owners** (4 MOU steps), **Delivered** horizontal strip with slide-over detail drawer (`#delivered-<slug>`), **Today in real estate** (shown when insights are published), and contact CTA band. |
| `/lease`                | Corporate occupiers & leasing brokers               | Searchable directory of available commercial floors and spaces for lease (`City`, `Property type`, `Minimum area` filters + active filter chips + pagination).                                                                                                                                                                                                                                                                                    |
| `/sale`                 | Investors, family offices & capital-markets brokers | Directory of **pre-leased** commercial assets for sale (with `Pre-leased` badge and public tenant profile).                                                                                                                                                                                                                                                                                                                                       |
| `/delivered`            | Prospective building owners, occupiers & partners   | Portfolio proof filtered by **4 mandate outcomes** (`All outcomes`, `Leased`, `Sold`, `Asset managed`, `Interiors delivered`) plus city, type, and area filters.                                                                                                                                                                                                                                                                                  |
| `/properties/[slug]`    | Brokers, occupiers & buyers                         | Dedicated property brief: hero gallery, quick facts strip (Area on offer, Availability, Building area, Type), unit-by-unit availability & price table (`Price on request` when hidden), full description, thumbnail gallery lightbox, specs table, delivered history, Google Maps link, and sticky enquiry form (or bottom Call / WhatsApp / Enquire bar on mobile).                                                                              |
| `/insights`             | Market followers & subscribers                      | Same-day Indian & Delhi NCR commercial real estate news briefs (`<= 40` words each) with timestamps, direct source links (`↗`), and **Daily brief email signup** (double opt-in).                                                                                                                                                                                                                                                                 |
| `/insights/verify`      | Email subscribers                                   | Double opt-in confirmation endpoint (`/insights/verify?token=...`).                                                                                                                                                                                                                                                                                                                                                                               |
| `/insights/unsubscribe` | Email subscribers                                   | One-step email unsubscribe endpoint (`/insights/unsubscribe?token=...`).                                                                                                                                                                                                                                                                                                                                                                          |
| `/about`                | Owners, brokers & partners                          | Commercial asset-management overview (explicitly distinct from brokerage), 4 capabilities, 4-step MOU workflow, and interactive FAQs.                                                                                                                                                                                                                                                                                                             |
| `/contact`              | Any prospect                                        | Split intake page with audience cards (Occupiers, Channel brokers, Owners/investors), direct phone/email/WhatsApp desk links (when env vars are configured), and the DPDP-compliant enquiry form.                                                                                                                                                                                                                                                 |
| `/privacy`              | Public compliance                                   | Privacy & DPDP Act data handling summary.                                                                                                                                                                                                                                                                                                                                                                                                         |

### Global Visitor Controls

- **Unified Bottom-Right Control (`Ask or WhatsApp`):** Single round/pill launcher at the bottom-right. Opens the quick menu (**Chat with assistant** + **Chat on WhatsApp** if configured) and expands the grounded AI Assistant panel without covering page content.
- **Follow Prompt (`FollowPrompt`):** Appears non-blockingly at the bottom-left after 40 seconds or 50% scroll. Lets visitors opt in via **WhatsApp**, **SMS**, or **Email**, or dismiss for **30 days** (`localStorage`).

---

## 2. Admin Panel (`/admin`) — Roles & Workflows

Sign in at **`/admin/login`**. Sessions last 7 days via HttpOnly cookie (`SESSION_COOKIE`). Two roles exist:

- **Admin:** Full access — everything an Editor can do **plus** recording private Owner MOU terms (`private.owner_agreements`), managing users, configuring AI assistant budgets/kill switch, and sending WhatsApp/SMS/email broadcasts.
- **Editor:** Day-to-day operations — creating/editing/publishing listings, uploading photos, recording deliveries, triaging enquiries, curating Insights, and adding AI assistant documents/FAQs.

### Admin Routes & How to Use Each

1. **Dashboard (`/admin`)**
   - Shows live KPIs: _New enquiries_, _Oldest unanswered time_, _Live listings_, _Drafts_, _MOUs expiring within 60 days_ (Admin only), and a collapsible **Account security · Change password** form for every signed-in staff user (changing password automatically revokes other active sessions).

2. **Properties (`/admin/properties` & `/admin/properties/[id]`)**
   - **Step A — Create Draft (`/admin/properties/new`):** Enter building Name, Property type, City/Micro-market, optional Address (`showFullAddress` controls whether full street address is public or withheld), Area, Floors, Year built, Summary, Description, **Pre-leased** checkbox, and **Public tenant summary**.
   - **Step B — Upload Photos:** Upload landscape commercial images (resized/stored locally via `sharp` into `MEDIA_DIR` and served safely at `/media/...`). Unpublished property photos automatically return `404` publicly so draft assets never leak. Mark one photo as cover.
   - **Step C — Add Offerings (`lease` / `sale`):** Specify Unit label (e.g., `4th floor`), Area (sq ft), Availability date, and optional Price (`Price visible` toggle — hidden prices display publicly as _Price on request_).
     - **Enforced Rule:** A `sale` offering **cannot publish** unless **Pre-leased** is checked on the property (`sale_preleased` domain rule).
   - **Step D — Private Owner Terms (Admin Only):** Select basis (`Owned by Assets Xperts` or `Authorised via Owner MOU`), Listing valid until date, Agreed commercial rate/notes. Stored strictly inside Postgres **`private.owner_agreements`** — ESLint and query architecture physically block public pages and the AI assistant from ever reading it.
   - **Step E — Publish:** The publish panel shows a live checklist (summary present, >= 1 photo with cover, open offering or public delivery, valid owner authority, and pre-leased check for sales). Once green, click **Publish**. Automatically makes the listing visible on the public site and eligible for AI indexing.
   - **Step F — Close a Deal & Record Delivery:** When a unit leases/sells — or to showcase standalone `Asset managed` or `Interiors delivered` mandates without open offerings — add a delivery record and pick an optional completion photo. Closing an open offering automatically converts it to a public `Delivered` card.

3. **Enquiries (`/admin/enquiries`)**
   - Filter visitor enquiries by status (`New`, `In progress`, `Closed`), update notes/status, and view property + offering context. Submitting a public enquiry also transactionally enqueues an `enquiry_alert` background job in `jobs`.

4. **Insights (`/admin/insights`)**
   - **Manage RSS Sources:** Add commercial news feeds (URLs + terms review date + notes), enable/pause feeds, and click **Poll enabled feeds now** to fetch, deduplicate, and score new articles automatically (`0–100` NCR commercial relevance).
   - **1-Tap Publish / Manual Brief:** Review scored drafts, refine the `<= 40`-word summary and optional _Our note_, and publish directly to `/insights` and the homepage. Or post a manual brief directly from a URL.

5. **Assistant (`/admin/assistant`)**
   - **Circuit Breaker & Budget:** Toggle the assistant **Enabled / Paused**, set daily token cap (`dailyTokenBudget`) and daily USD cost cap (`dailyCostCapUsd`).
   - **Reindex Public Knowledge:** Click **Reindex public site & listings** whenever you want immediate `pgvector` re-sync of `/about`, FAQs, and published properties.
   - **Knowledge Documents & FAQs:** Add authoritative internal briefs/policy docs (with `asOfDate` and `Published` / `Withdrawn` status) and curated FAQ Q&A pairs.
   - **Recent Activity & Thumbs Feedback:** Monitor redacted visitor questions, outcomes (`answered`, `refused`, `handoff`), and helpful/unhelpful feedback.

6. **Updates & Broadcasts (`/admin/updates`)** _(Admin Only)_
   - Displays opted-in active/pending/unsubscribed counts for **WhatsApp**, **SMS**, and **Email**.
   - Compose approved template announcements (`max 500 chars`) and queue delivery to active subscribers.
   - Includes webhook support (`WHATSAPP_WEBHOOK_URL`, `SMS_WEBHOOK_URL`, `EMAIL_WEBHOOK_URL`); when webhook URLs are omitted locally, broadcasts run in **sandbox mode** (recording `broadcast_deliveries` audit rows safely without sending live messages).
   - Visitors can opt out automatically via `/api/notifications/opt-out` (`STOP`, `UNSUBSCRIBE`, `CANCEL`).

7. **Lists and Fields (`/admin/taxonomy`)** _(Admin Only)_
   - Manage Property types, Cities & Micro-markets (hierarchical parent -> child), and dynamic Property attribute definitions (e.g., `Parking spaces`, `Power backup`, `Floor plate`).

8. **Users (`/admin/users`)** _(Admin Only)_
   - Create staff accounts (`admin` or `editor` with >= 12-char password) and deactivate/restore accounts (deactivation immediately invalidates active sessions).

---

## 3. Essential Commands Reference

Run all commands inside `assets-xperts/` (`cd /Users/apple/Desktop/IA/AssetXperts/assets-xperts`):

```bash
# 1. Environment & Database Startup
cp .env.example .env                      # Set DATABASE_URL, IP_HASH_SALT (>=16 chars), ADMIN_EMAIL, ADMIN_PASSWORD
docker compose up -d                      # Starts PostgreSQL 16 + pgvector on port 5433

# 2. Schema, Migrations, Seed & Admin Account
npm run db:generate                       # Generate new Drizzle SQL migration after editing src/db/schema/*
npm run db:migrate                        # Apply SQL migrations (runs scripts/migrate.ts)
npm run db:seed                           # Load 9 real-photo sample properties, sample insights, FAQs & pgvector index
npm run admin:create                      # Create/promote admin user using ADMIN_EMAIL & ADMIN_PASSWORD from .env

# 3. Development & Production Execution
npm run dev                               # Start development server at http://localhost:3000 (webpack mode)
npm run build                             # Build production Next.js app cleanly (webpack mode)
npm run start                             # Start built production server (default port 3000; pass -p 3099 for alternate port)

# 4. Quality Gates & Tests
npm run format                            # Auto-format codebase with Prettier
npm run check                             # Runs: ai:sync --check -> format:check -> lint (--max-warnings=0) -> typecheck -> unit tests
npm run test                              # Run unit tests (tests/unit/*.test.ts)
TEST_DATABASE_URL=postgres://ax:ax@127.0.0.1:5433/assets_xperts_test npm run test:integration
                                          # Full Postgres integration suite (WARNING: resets schema on assets_xperts_test)
```

### Special Launch Flags (`.env`)

- `HOLDING_PAGE=true` — Switches `/` cleanly to the single-screen branded holding page with direct Call / WhatsApp / Email buttons while keeping `/admin` accessible.
- `ALLOW_INDEXING=true` — Switches `robots.txt` & HTML meta from `noindex, nofollow` to indexable for live launch.
- `OPENAI_API_KEY=...` — Optional; upgrades AI Assistant responses from deterministic retrieved summaries to LLM synthesis strictly grounded in retrieved context.
