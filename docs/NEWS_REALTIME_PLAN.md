# Real-Time Commercial Real Estate & Regulatory News Plan (Inshorts-Style)

Assets Xperts delivers **60-word commercial real estate and regulatory briefs** on `/` (`Today in real estate`) and `/insights`, each linking directly to the original source.

---

## 1. Architecture Overview

1. **Automated Ingestion (`/api/cron/news`):**
   - Triggered on a recurring schedule via Vercel Cron (`vercel.json`) or external scheduler using `Authorization: Bearer <CRON_SECRET>`.
   - Fetches active RSS / Atom feeds registered in `ax_public.news_sources` (e.g., _Economic Times Realty_, _Mint Real Estate_, _RBI Press Releases_, _IBBI / RERA regulatory circulars_).
2. **Relevance Filtering & Inshorts Summarization (`src/modules/news/domain.ts`):**
   - `scoreCommercialRelevance(title, description)` filters out residential noise and prioritizes commercial office leasing, warehousing/logistics, REITs, RERA commercial escrow rules, RBI lending norms, and Delhi NCR infrastructure.
   - `synthesizeBrief(item)` condenses the feed item into a **45–60 word crisp brief** (`summary`) preserving key numbers, dates, and regulatory impact.
   - Deduplicates by `originalUrl` (unique constraint in `ax_public.news_items`) and discards stale items older than 24 hours (`isOlderThan24Hours`).
3. **Editorial Moderation vs. Auto-Publish (`/admin/insights`):**
   - Incoming cron items land in `news_items` for 1-click review & optional `ourNote` ("Why it matters for NCR asset owners") or can be auto-published above a relevance threshold.
   - Admins can also publish **Manual Briefs** immediately when breaking policy or municipal notifications drop.
4. **Subscriber Alerts (`ax_public.subscribers`):**
   - Verified subscribers receive curated brief digests without leaving the platform.

---

## 2. Recommended Production Feed Sources

| Source                         | Category                                | Ingestion Method     |
| ------------------------------ | --------------------------------------- | -------------------- |
| Economic Times Realty          | NCR Leasing, REITs, Institutional Deals | RSS (`news_sources`) |
| LiveMint Companies / Infra     | Policy, Infrastructure, RBI Credit      | RSS (`news_sources`) |
| RBI / SEBI / RERA Circulars    | REIT, SM-REIT, Commercial Escrow Rules  | RSS / Manual Brief   |
| Press Information Bureau (PIB) | Expressways, Metro Corridors, Logistics | RSS (`news_sources`) |

---

## 3. Environment Variables for Production Cron

```bash
CRON_SECRET="your-random-cron-secret"
```

Configure `vercel.json` cron schedule (e.g., `0 */4 * * *`) to hit `/api/cron/news` every 4 hours.
