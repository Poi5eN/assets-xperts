# Assets Xperts website

Public site (Delivered, For lease, For sale, property pages, enquiries) and an admin for
listings, photos, owner terms, enquiries, lists and users.

**Status: version 0.1 application code; spec, design, copy and plan as of 30 November 2026. Not ready for public launch.** All listings are
invented demo data with generated illustrations. The new design in `DESIGN.md` is not built
yet.

## Run it

Needs Node 22+ and Docker (or any PostgreSQL 16).

```bash
npm ci
cp .env.example .env      # set IP_HASH_SALT, ADMIN_EMAIL, ADMIN_PASSWORD
docker compose up -d      # Postgres on port 5433
npm run db:migrate
npm run db:seed           # optional demo data
npm run admin:create
npm run dev               # http://localhost:3000 and /admin
```

PowerShell: use `Copy-Item .env.example .env` instead of `cp`.

## Start building with an AI tool

Using Antigravity: follow `docs/ANTIGRAVITY.md`, which has the setup and a prompt for each
slice.

Open this folder in the tool, then paste:

> Read AGENTS.md, then use the run-phase skill. Start with the current phase in
> docs/PROGRESS.md. Show me your plan and wait for approval.

| Tool        | Instructions                 | Skills           | Agents                            |
| ----------- | ---------------------------- | ---------------- | --------------------------------- |
| Claude Code | `CLAUDE.md`                  | `.claude/skills` | `.claude/agents`                  |
| Antigravity | `AGENTS.md`, `.agents/rules` | `.agents/skills` | `.agents/agents` (reviewers only) |
| Codex       | `AGENTS.md`                  | `.agents/skills` | `.codex/agents`                   |

- Use **one tool per branch**. Two agents editing the same files will overwrite each other.
- MCP servers (browser and Next.js tools): Claude Code reads `.mcp.json`; Antigravity uses
  `.agents/mcp_config.json` (the app may need the entries copied into its own config).
  Codex: add the same two servers in its MCP settings.
- Ask for an agent by name, for example "have design-reviewer check the home page".
- Edit skills in `.agents/skills` and agents in `tooling/agents`, then `npm run ai:sync`.
- Optional third-party skills: read them first, then `bash scripts/setup-ai-tools.sh`.
  `DESIGN.md` overrides their taste.

## Documents

`docs/PRODUCT.md` spec · `docs/PLAN.md` phases · `docs/PROGRESS.md` current state ·
`DESIGN.md` visual rules · `docs/CONTENT.md` copy and claims · `docs/ASSISTANT.md` AI assistant · `docs/COPY.md` site copy · `docs/NEWS.md` insights · `docs/ANTIGRAVITY.md` · `docs/ARCHITECTURE.md` ·
`docs/STAKEHOLDER_QUESTIONS.md` · `ADOPT_IN_EXISTING_REPO.md` (setting this up in another repository)

## First listing in the admin

1. **Add property**: name, type, location, short summary. It saves as a draft.
2. Upload photos (the first becomes the cover).
3. Add a lease or sale offering, or past work.
4. As an admin, record **Owned** or **MOU** under owner terms.
5. **Publish**. The checklist shows anything missing.

When a deal completes, use "Mark leased/sold and move to Delivered" on the offering.

## Checks

```bash
npm run check    # generated files, format, lint, types, unit tests
npm run build
TEST_DATABASE_URL=postgres://ax:ax@127.0.0.1:5433/assets_xperts_test npm run test:integration
```

The integration tests **erase** the database named in `TEST_DATABASE_URL`.
