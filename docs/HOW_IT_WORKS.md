# How It Works — System Architecture, RAG AI Assistant, Insights & Jobs

This document explains the engineering architecture behind Assets Xperts so developers and stakeholders understand exactly how data isolation, AI search, news curation, and notifications work.

---

## 1. Architecture & Privacy Boundary

The codebase enforces clean boundaries via Next.js App Router + Drizzle ORM + ESLint rules (`eslint.config.mjs`):

```
src/app/** & src/components/**    ──(DTOs only)──▶   src/modules/*/page-data.ts or actions.ts
                                                              │
                                                              ▼
                                                      src/modules/*/service.ts
                                                        ├── public queries  ──▶ public schema only
                                                        └── admin/agreements ─▶ public + private schema
```

- **Strict UI/DB separation:** ESLint forbids `src/app/**` and `src/components/**` from importing `@/db` or `drizzle-orm` directly.
- **Physical Private Schema Isolation:** Owner commercial agreements (MOU expiry, agreed rate/commission notes, owner internal contacts) live in PostgreSQL schema **`private.owner_agreements`**. Only `src/modules/agreements/` may import `@/db/schema/private`. Public pages, listings search, and AI assistant tools **never** query `private`.

---

## 2. How the AI Assistant & Hybrid RAG Pipeline Work

Located in `src/modules/assistant/`:

```
Visitor question ──▶ Rate limit (20 req / 10 min per hashed IP)
                        │
                        ▼
                 PII Redaction (emails/phones stripped before logging)
                        │
                        ▼
                 Kill Switch & Daily Token / USD Budget Gate
                        │
                        ▼
                 Intent & Guardrail Classifier (`domain.ts`)
                 ├── refuse_injection ("ignore instructions", "agreed amount") ──▶ Safe refusal
                 ├── refuse_advice (negotiation, valuation, legal/ROI advice)   ──▶ Team handoff refusal
                 └── structured_listing / rag
                        ├── 1. Answer cache lookup (`answer_cache`, invalidated by content version)
                        ├── 2. Tool query (`tools.ts`: live SQL over published offerings & properties)
                        └── 3. Hybrid Search (`retrieval.ts` over `knowledge_chunks`):
                                  ├── pgvector cosine distance (`embedding <=> queryVec`)
                                  └── PostgreSQL GIN full-text search (`websearch_to_tsquery`)
                                  └── Combined via Reciprocal Rank Fusion (RRF)
                        │
                        ▼
                 Grounded Response Generation (`llm.ts`)
                 ├── With OPENAI_API_KEY: concise answer strictly bounded to retrieved snippets
                 └── Offline / no key: deterministic factual summary built from verified hits
                        │
                        ▼
                 Link & Safety Validator (`validateAnswerLinks`)
                 (Strips/blocks any `/properties/<slug>` link not returned by verified tools)
```

### Knowledge Ingestion (`indexer-core.ts`)

1. Collects public content from 4 sources: `/about` services & MOU workflow, published **FAQs** (`faq_entries`), admin **knowledge documents** (`knowledge_sources` with optional `asOfDate`), and **published properties** (withheld/draft properties are marked `"withdrawn"` and excluded).
2. Splits text into `~1400`-character sentence-aligned chunks, prefixing each chunk with the document title for stronger retrieval accuracy.
3. Computes normalized 384-dimensional feature-hash embeddings (`embedText384`) and stores them alongside English `tsvector` FTS columns inside `knowledge_chunks`.
4. Content hashes prevent redundant re-embedding on unchanged pages.

---

## 3. How Commercial News Insights Work

Located in `src/modules/news/`:

1. **Feed Ingestion (`rss.ts` + `service.ts`):** Parses RSS 2.0 and Atom XML feeds safely (`fetch` with 12s timeout). Tracks consecutive feed failures automatically (`consecutiveFailures`) without crashing the scheduler.
2. **Scoring & De-duplication (`domain.ts`):**
   - Deduplicates globally on `originalUrl`.
   - Scores each headline/excerpt `0–100` for Delhi NCR & Indian commercial relevance (prioritising terms like _office, lease, commercial, Gurugram, Noida, REIT, fit-out, warehouse, pre-leased_, while penalising residential-only noise like _2 BHK, bungalow, villa_).
   - Flags items older than 24 hours as `isLate`.
   - Synthesizes a clean plain-text draft clamped strictly to **`<= 40` words** (`clampBriefWords`).
3. **Human-in-the-Loop Curation (`/admin/insights`):** Editors review drafts, adjust summary / `ourNote`, and publish in one tap. Published briefs keep attribution (`sourceName`, `sourcePublishedAt`, and external `originalUrl`).
4. **Email Subscription (`subscribers`):** Supports double opt-in tokens (`/insights/verify`), rate-limited signup per hashed IP, and 1-step opt-out tokens (`/insights/unsubscribe`).

---

## 4. How Background Jobs, Alerts & Broadcasts Work

Located in `src/modules/jobs/service.ts` and `src/modules/notifications/service.ts`:

- **Durable Postgres Job Queue (`jobs`):** Enqueued inside database transactions alongside enquiries (`enquiry_alert`), email opt-ins (`subscriber_double_opt_in`), or broadcasts (`send_broadcast`). Failed jobs automatically retry with exponential backoff up to `maxAttempts` (`5`), preserving `lastError` for debugging.
- **Broadcasts & Opt-Out (`notifications`):**
  - Captures explicit DPDP consent (`consentTextVersion`, `consentedAt`, normalized phone `+91...` or lowercase email).
  - `/api/notifications/opt-out` accepts JSON webhook payloads from WhatsApp/SMS providers; keywords `STOP`, `UNSUBSCRIBE`, `OPT OUT`, `CANCEL` mark matching subscribers `unsubscribedAt = now()`.
  - `dispatchBroadcast` delivers via `WHATSAPP_WEBHOOK_URL` / `SMS_WEBHOOK_URL` / `EMAIL_WEBHOOK_URL` when configured, or cleanly logs `"sandbox_recorded"` rows in `broadcast_deliveries` during local testing.
