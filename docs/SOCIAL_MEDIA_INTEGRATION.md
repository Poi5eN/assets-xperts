# Social Media Real-Time Integration Guide

Assets Xperts supports **two complementary workflows** for keeping `/social` and the property showcase updated in real time across **LinkedIn**, **Instagram**, **Facebook**, and **Pre-leased Advertisements**:

---

## 1. Automated Real-Time Sync (`POST /api/webhooks/social`)

Use **Make.com**, **Zapier**, **n8n**, or a direct **Meta Graph API webhook** to push new posts automatically the moment you publish on LinkedIn, Instagram, or Facebook.

### Environment Setup

Add a strong random secret in Vercel Project Settings → Environment Variables (and `.env.local` for local testing):

```bash
SOCIAL_WEBHOOK_SECRET="your-32-char-random-secret"
```

### Request Format

- **Endpoint:** `POST https://assets-xperts.vercel.app/api/webhooks/social`
- **Headers:**
  - `Content-Type: application/json`
  - `x-webhook-secret: <SOCIAL_WEBHOOK_SECRET>` (or `Authorization: Bearer <SOCIAL_WEBHOOK_SECRET>`)
- **Body (JSON):**

```json
{
  "platform": "linkedin",
  "caption": "Leased 24,000 sq ft Grade-A office floor in Sector 62, Noida.",
  "postUrl": "https://www.linkedin.com/posts/assetsxperts-...",
  "publishedDate": "2026-12-07",
  "imageUrl": "https://media.licdn.com/..."
}
```

- Valid `platform` values: `"linkedin"`, `"instagram"`, `"facebook"`, `"advertisement"`.
- `publishedDate` is optional (defaults to today in `YYYY-MM-DD`).
- On success (`201 Created`), Next.js immediately revalidates `/social` and `/admin/social`.

### Recommended Automation Recipes

1. **Instagram & Facebook (Meta Business Suite):**
   - Trigger: _New Media Posted on Instagram Business / Facebook Page_ in Make or Zapier.
   - Action: HTTP `POST` to `/api/webhooks/social` mapping `caption`, `permalink` → `postUrl`, and `media_url` → `imageUrl`.
2. **LinkedIn Company Page:**
   - Trigger: _New Company Update_ (LinkedIn Organizations API via Make/Zapier/n8n).
   - Action: HTTP `POST` to `/api/webhooks/social` with `platform: "linkedin"`.

---

## 2. One-Click Manual Curation (`/admin/social`)

For sponsored advertisements or one-off posts:

1. Open `/admin/social`.
2. Paste the **Post URL** and click **Auto-fetch from URL**.
3. Assets Xperts fetches Open Graph (`og:description`, `og:title`, `og:image`) metadata directly and pre-fills the **Caption** and **Image URL** fields.
4. Click **Publish post** — it appears immediately on `/social`.
