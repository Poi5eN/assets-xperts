# Assets Xperts Platform

Full-stack commercial real estate asset management platform built with Next.js 16 App Router, TypeScript, Tailwind CSS 4, Drizzle ORM, and PostgreSQL 16 (`pgvector`).

**Status:** Phases 0 through 4 implemented and verified cleanly locally (public showcase & filters, admin CMS & MOU privacy boundary, Insights news curation & email opt-in, pgvector RAG AI Assistant, and WhatsApp/SMS opt-in/broadcast pipeline). Currently loaded with clearly labelled **Sample** commercial listings paired with real Unsplash commercial architecture photography ready for content replacement before go-live.

## Quick Start

Needs Node 22+ and PostgreSQL 16 with `pgvector` (via Docker / Colima).

```bash
cp .env.example .env      # Set DATABASE_URL, IP_HASH_SALT (>=16 chars), ADMIN_EMAIL, ADMIN_PASSWORD
docker compose up -d      # Starts pgvector/pgvector:pg16 on port 5433
npm ci
npm run db:migrate        # Applies all Drizzle SQL migrations (0001..0004)
npm run db:seed           # Seeds 9 sample commercial properties + real photos + insights + pgvector index
npm run admin:create      # Creates initial Admin account from .env
npm run dev               # Opens http://localhost:3000 and /admin
```

## Production Run

```bash
npm run build             # Builds all 29 Next.js routes cleanly via --webpack
npm run start             # Serves optimized production app on http://localhost:3000
```

## Verification Commands

```bash
npm run check             # Sync check + Prettier + ESLint (--max-warnings=0) + typegen/tsc + 23 unit tests
npm run build             # Full production bundle verification
TEST_DATABASE_URL=postgres://ax:ax@127.0.0.1:5433/assets_xperts_test npm run test:integration
                          # 19 end-to-end tests against disposable Postgres DB
```

> **Note:** Integration tests reset schemas on the database specified in `TEST_DATABASE_URL`. Always point `TEST_DATABASE_URL` at a dedicated test database (`assets_xperts_test`), never production.

## Documentation Map

- **[docs/GUIDE.md](docs/GUIDE.md)** — Complete site navigation map, step-by-step Admin CMS workflows, and all CLI commands.
- **[docs/HOW_IT_WORKS.md](docs/HOW_IT_WORKS.md)** — Deep dive into the pgvector RAG AI Assistant, Insights feed scorer, security/privacy boundary, and background jobs.
- **[DESIGN.md](DESIGN.md)** · **[docs/COPY.md](docs/COPY.md)** · **[docs/PLAN.md](docs/PLAN.md)** · **[docs/PROGRESS.md](docs/PROGRESS.md)** · **[docs/STAKEHOLDER_QUESTIONS.md](docs/STAKEHOLDER_QUESTIONS.md)**
