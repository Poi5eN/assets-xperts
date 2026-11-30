# Building in Antigravity

Everything Antigravity needs is already in this repository:

| What               | Where                                                   | Loaded                                            |
| ------------------ | ------------------------------------------------------- | ------------------------------------------------- |
| Project rules      | `AGENTS.md`                                             | Always                                            |
| Topic rules        | `.agents/rules/ui.md`, `data.md`, `content.md`          | When matching files are touched, or when relevant |
| Skills             | `.agents/skills/<name>/SKILL.md`                        | When a task matches, or by name                   |
| Reviewer subagents | `.agents/agents/code-reviewer.md`, `design-reviewer.md` | When delegated                                    |
| MCP servers        | `.agents/mcp_config.json` (Next.js tools, Playwright)   | Workspace                                         |

Builders run as the main agent with skills. Only the two reviewers are subagents, because
Antigravity gives a custom agent no tools unless they are listed, and they only need to
read files and run commands.

## One-time setup

1. Install Node 22 or later, Docker Desktop and Git.
2. Unzip the kit, open a terminal in the folder, and follow README "Run it".
3. `git init`, commit, push to a private repository.
4. Open the folder in Antigravity. Check that the skills (run-phase, design-system,
   content-truth, db-change, new-feature, quality-gate, assistant-change) and the two
   reviewer agents are listed, and that the MCP servers start. If an MCP server does not
   appear, add the same entries in Antigravity's MCP settings.
5. Settings to prefer: planning mode for every phase; terminal commands that change state
   (installs, migrations, git push) need your review; let the agent use the browser for
   visual checks.
6. Put the logo files and your best property photos in `public/brand/` and
   `content-inbox/` (not committed until they are cleared for use).

## Prompts to paste, in order

Start every session with:

> Read AGENTS.md and docs/PROGRESS.md, then use the run-phase skill for the current phase.
> Show me the plan as an artifact and wait for my approval before changing code.

### Phase 0: holding page

> Build a one-page holding site at `/` behind a `HOLDING_PAGE=true` flag, using the
> "Holding page" copy in docs/COPY.md and the tokens in DESIGN.md. Logo, one line, phone,
> WhatsApp and email buttons. No other routes change when the flag is off. Check it at 390px
> and 1440px in the browser and attach screenshots.

### Phase 1, slice 1: design system

> Use the design-system skill. Replace the old palette and Archivo with the tokens and type
> in DESIGN.md. Build the header, mobile menu, footer and floating WhatsApp button, plus
> buttons, fields, chips and cards with all states. Show a component page at /dev/ui (not
> linked, noindex). Screenshots at 390px and 1440px.

### Phase 1, slice 2: data changes

> Use the db-change skill. Add delivery types asset_managed and interiors (no offering
> required), a pre_leased flag and optional public tenant description on properties, and a
> rule that a sale offering cannot publish unless the property is pre-leased. Add a jobs
> table and worker with retries for enquiry email alerts. Tests first, then the admin form
> changes. Run the integration tests on a disposable database.

### Phase 1, slice 3: home

> Build the home page in the order given in DESIGN.md with copy from docs/COPY.md through
> src/content/home.ts. Delivered strip with an accessible drawer. Hide empty sections.
> Then have the design-reviewer subagent review the screenshots and fix its findings.

### Phase 1, slice 4: listings, property, about, contact

> Restyle For lease, For sale (with the Pre-leased badge), Delivered, the property page
> (offerings table, sticky enquiry, mobile action bar, WhatsApp prefill, share), About and
> Contact, following DESIGN.md and COPY.md. Then code-reviewer on the diff and
> design-reviewer on screenshots.

### Phase 1, slice 5: launch basics

> Work through the "Launch basics" list in docs/PLAN.md phase 1 one item at a time. Ask me
> for hosting, domain, email provider and recipients before writing code that needs them.

### Phase 2: Insights

> Read docs/NEWS.md. Build news sources, news items and the 30-minute ingestion job with
> de-duplication and a relevance filter, AI-drafted summaries under 40 words in our own
> words, an admin approval list that works on a phone, the Insights page and home block,
> and email subscribe with double opt-in. Use the content-truth skill for all text.

### Phase 3: assistant

> Read docs/ASSISTANT.md and use the assistant-change skill. Start with the evaluation set
> and runner, then tools over public queries, then document upload and hybrid search,
> then the chat UI. Stop after each step with the evaluation results.

## Working habits that keep the code clean

- One slice per conversation; start a new conversation for the next slice.
- Review the plan artifact before approving; reject plans that touch files outside the slice.
- Read every diff. Ask "why" for new dependencies.
- Run `npm run check` yourself before committing; commit after each green slice.
- Do not run Antigravity and another coding agent on the same branch.
