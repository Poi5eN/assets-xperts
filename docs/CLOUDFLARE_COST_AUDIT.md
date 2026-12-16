# Cloudflare Free Setup & Zero-Bill Cost Audit

This guide covers running **Assets Xperts** in static-first mode (`STATIC_DATA_ONLY="true"`) across **`https://assetsxperts.in`** and **`https://assets-xperts.vercel.app`** on free-tier infrastructure without billing surprises.

---

## 1. How Static Mode (`STATIC_DATA_ONLY="true"`) Works

When `STATIC_DATA_ONLY="true"` is set in `.env.local` (and in Vercel Project Settings → Environment Variables):

- All public pages (`/`, `/about`, `/delivered`, `/lease`, `/sale`, `/properties/[slug]`, `/insights`, `/social`, `/contact`) read directly from [static-snapshot.json](file:///Users/apple/Desktop/IA/AssetXperts/assets-xperts/src/data/static-snapshot.json) and local images in `public/images/static-properties/` (or Cloudflare R2 when `NEXT_PUBLIC_MEDIA_BASE_URL` is set).
- **Zero Supabase Postgres queries** and **zero Supabase Storage egress** occur on visitor traffic.
- Enquiries on `/contact` return a clean confirmation without hitting Postgres (visitors also have direct Call / WhatsApp / Email buttons).

---

## 2. Real-Time News Setup (`cloudflare/news-worker` + `NewsData.io`)

Two options are wired and work together:

### Option A (Recommended): Cloudflare Free Worker (`cloudflare/news-worker/`)

- Polls **ET Realty RSS** every hour (zero delay) and **NewsData.io** every 2nd hour (**12 credits/day**, well under the 200/day free quota, hard-capped at `MAX_DAILY_CREDITS: "60"`).
- Stores one JSON list in **Workers KV**. Visitors read `/api/news` — never spending NewsData credits.
- CORS (`ALLOWED_ORIGIN`) is already configured for **both** `https://assetsxperts.in` and `https://assets-xperts.vercel.app`.

Deploy steps:

```bash
cd ../cloudflare/news-worker
npm install
npx wrangler login
npx wrangler kv namespace create NEWS_KV
# Paste the returned id into wrangler.jsonc -> kv_namespaces[0].id
npx wrangler secret put NEWSDATA_API_KEY
npx wrangler deploy
```

Then set in Vercel / `.env.local`:

```bash
NEXT_PUBLIC_NEWS_URL="https://ax-news-sync.<your-subdomain>.workers.dev/api/news"
```

### Option B (Zero-Worker Fallback): Direct Cached NewsData.io

If you set `NEWSDATA_API_KEY` directly in `.env.local` / Vercel, `src/modules/news/newsdata.ts` caches `/api/1/latest` for **4 hours** (`revalidate: 14400` = max 6 credits/day) and filters strictly for Indian commercial real estate.

---

## 3. SociableKIT Widget (`/social`)

Set any of these in `.env.local` / Vercel:

```bash
NEXT_PUBLIC_SOCIABLEKIT_LINKEDIN_ID="your-widget-id"
NEXT_PUBLIC_SOCIABLEKIT_INSTAGRAM_ID=""
NEXT_PUBLIC_SOCIABLEKIT_FACEBOOK_ID=""
```

- Lazy-loads only when `/social` scrolls into view inside a fixed-height frame (`min-h-[540px]`, zero layout shift).
- Note: SociableKIT Free allows 1 widget / 1 source (~2,000 views/mo) and requires manual sync in their dashboard; SociableKIT Pro ($10/mo) adds auto-sync. Unconfigured tabs automatically fall back to your curated `SocialFeedGrid`.

---

## 4. Cloudflare DNS & Free R2 Setup (`assetsxperts.in`)

1. **Move `assetsxperts.in` DNS to Cloudflare (Free Plan):**
   - Add `assetsxperts.in` in Cloudflare.
   - Verify all existing **MX, SPF, DKIM, DMARC** records match your registrar (keep mail records grey-cloud `DNS only`).
   - Turn off DNSSEC at registrar before switching nameservers.
2. **Create R2 Bucket (`ax-media`):**
   - Free tier: **10 GB storage**, **1M Class A writes/mo**, **10M Class B reads/mo**, **$0 egress**.
   - Connect custom domain **`media.assetsxperts.in`** under Bucket Settings → Custom Domains (never use `r2.dev` in production — only custom domains get Cloudflare Edge CDN caching).
   - Add a Cloudflare Cache Rule to cache everything on `media.assetsxperts.in`.
   - Set R2 CORS policy to allow `GET` from `https://assetsxperts.in` and `https://assets-xperts.vercel.app`.
3. **Sync Images & Enable Direct URLs:**
   ```bash
   cd assets-xperts
   R2_BUCKET=ax-media node scripts/sync-media-to-r2.mjs
   ```
   Then set in `.env.local` & Vercel:
   ```bash
   NEXT_PUBLIC_MEDIA_BASE_URL="https://media.assetsxperts.in"
   ```

---

## 5. Cost-Audit Checklist (Preventing Unexpected Bills)

- [x] **`images: { unoptimized: true }`** in `next.config.ts` — avoids Vercel's 5,000/mo Image Optimization transformation meter.
- [x] **Bypass `/media/[...key]` proxy** — `NEXT_PUBLIC_MEDIA_BASE_URL` serves images straight from Cloudflare CDN (`0` Vercel function invocations, `0` Vercel origin transfer, `$0` R2 egress).
- [x] **4-hour / 2-hour shared news cache** — visitor traffic never triggers NewsData.io API calls directly.
- [x] **1-year `immutable` cache headers on R2 uploads** — repeat image views hit Cloudflare Edge Cache instead of counting as R2 Class B reads.
- [x] **Budget alert** — if you add a payment card to Cloudflare for R2, set a **$1 billing alert** on day 1 and review Usage on day 7 and day 30.
