# AI assistant

A chat assistant on the public site that answers questions about Assets Xperts and its
listed properties accurately, cites where each answer came from, and hands serious
visitors to an enquiry. Built in phase 3, after launch and the Insights section.

## Principle: route, then retrieve

Most questions are about facts already in the database (what is available, where, how big,
from when). Those are answered by **tools that call the existing public queries**, never by
searching text. Search (RAG) is only for prose: company pages, services, FAQ, property
descriptions and approved documents.

| Question type                               | Answered by                                     | Why                           |
| ------------------------------------------- | ----------------------------------------------- | ----------------------------- |
| "Offices over 10,000 sq ft in Gurugram?"    | `search_listings` tool over `public-queries.ts` | Exact, current, no embeddings |
| "Tell me about Sample Tower A"              | `get_property` tool                             | Same data the page shows      |
| "Do you take buildings under MOU?"          | Hybrid search over approved content             | Prose, needs meaning          |
| "What will the rent be after negotiation?"  | Refusal and handoff                             | Not ours to promise           |
| Anything personal, legal, tax or investment | Refusal and handoff                             | Out of scope, risk            |

## Knowledge the stakeholder will provide

Staff upload documents periodically (PDF, Word exported to PDF, or text): company profile,
FAQ answers, service descriptions, and market notes such as rent ranges by micro-market.
Each upload has a title, an "as of" date, and a status (draft, published, withdrawn).

- Market questions ("What is the rent in Cyber City?") are answered **only** from uploaded,
  published documents, quoting the document's "as of" date. Never from the model's own
  memory or a web search: a wrong figure under the company's name does more harm than
  "I don't have that; our team can help".
- Questions about places we do not cover ("anything in BKC Mumbai?") get a clear "not
  available" with an offer to talk to the team.
- Scanned PDFs need text extraction; the admin shows which pages had no readable text.

## Request flow

1. Rate limit and budget check (per visitor, per IP hash, and a daily total). Over budget:
   show contact options, no model call.
2. Normalise the question; check the answer cache (keyed by question and content version).
3. **One** model call with the system prompt, the last 6 turns (older turns summarised), and
   tool definitions. The model may call at most 2 tool rounds.
4. Tools return compact JSON (ids, names, areas, status, URLs), never page HTML.
5. Retrieval returns at most 6 chunks and 3,000 tokens in total.
6. Validate the answer before sending: every property name or link must come from this
   turn's tool results; any price must have been public in those results. Fail: send a safe
   fallback with links instead.
7. Stream the answer with source chips and an "Enquire about this" action.
8. Log tokens, cost, latency, sources and outcome.

These limits (6 turns, 2 tool rounds, 6 chunks, 3,000 tokens, answer cap 400 tokens) are
starting design limits, to be tuned against the evaluation set, not measured figures.

## Token efficiency

- Structured questions skip retrieval entirely.
- Static system prompt and tool definitions placed first so provider prompt caching can apply
  where the chosen provider supports it.
- Answer cache for repeated questions, invalidated when the content version changes.
- Chunks of about 300 to 500 tokens with a title line; no whole pages in context.
- No separate "router" model call: routing is the model's tool choice.
- Hard caps: input tokens per request, output tokens, messages per conversation, daily spend.
  An admin switch turns the assistant off instantly.

## Data and schema (phase 3 migration)

Requires the `vector` extension (pgvector) in PostgreSQL. Local and CI images change to a
PostgreSQL 16 image that includes pgvector in phase 3, step 1.

| Table                | Holds                                                                                                                                                          | Notes                                            |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `knowledge_sources`  | kind (property, page, faq, document), reference id, title, URL, status, content hash, version, indexed at                                                      | One row per indexable item                       |
| `knowledge_chunks`   | source id, order, text, token count, `tsvector` (generated), `embedding vector(N)`, embedding model, metadata (city, type, section, property id)               | Full-text GIN index; vector index chosen by size |
| `faq_entries`        | question, answer, status (draft, published), owner, reviewed at                                                                                                | Staff-written; the best source of truth          |
| `assistant_sessions` | anonymous id, IP hash, started at, consent shown                                                                                                               | No names or phone numbers                        |
| `assistant_messages` | session, role, redacted text, tool calls, cited source ids, model, input, cached and output tokens, cost, latency, outcome (answered, refused, handoff, error) | Cost and quality reporting                       |
| `assistant_feedback` | message, helpful yes/no, note                                                                                                                                  | From the thumbs buttons                          |
| `answer_cache`       | normalised question hash, content version, answer, sources, hits, expires at                                                                                   | Cheap repeats                                    |
| `jobs` (phase 1)     | type, payload, status, attempts, run after                                                                                                                     | Shared with enquiry alerts; carries reindex jobs |

Rules:

- Only **published, public** content is indexed. Never the `private` schema, drafts, hidden
  prices, hidden addresses, enquiries or admin notes.
- The assistant reads through a **separate read-only database role** with no access to
  `private` or to enquiry tables. Defence in depth, not a replacement for module rules.
- Publishing, editing, archiving or MOU expiry enqueues a reindex job in the same transaction.
  Archived or expired items are removed from the index before the transaction ends.
- `N` (embedding size) is fixed by the embedding model chosen in phase 3. Changing models
  means a full re-embed into a new column, then a switch.

## Search

Hybrid: PostgreSQL full-text search and vector similarity run separately, merged with
reciprocal rank fusion, then filtered by metadata. The corpus will be small (hundreds to a
few thousand chunks), where an exact scan may be fast enough and an approximate index may be
unnecessary. Measure before adding an HNSW index; if one is added with filters, use pgvector
0.8 or later with iterative scans enabled.

## Guardrails

| Risk                                | Control                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| Invented property, price or fact    | Answer validation against this turn's tool results; "I don't know" plus handoff otherwise |
| Private data leak                   | Read-only role, index only public content, tests that search for private values in output |
| Prompt injection in indexed text    | Only staff-authored content is indexed; retrieved text is wrapped and treated as data     |
| Injection or abuse in user messages | Length limit, rate limits, no tools that write or send anything                           |
| Advice the company cannot give      | Refuse investment, legal, tax, negotiation and valuation questions; offer a person        |
| Collecting personal data in chat    | Do not ask for name or phone in chat; the enquiry form handles consent                    |
| Runaway cost                        | Per-request caps, daily budget, kill switch, cost dashboard                               |
| Stale answers                       | Reindex on change; cache keyed by content version; "as of" dates on facts                 |
| Wrong positioning                   | System prompt states: asset manager, brokers are channel partners                         |

Visitors are told they are talking to an automated assistant that can be wrong, with a link
to a person. Chat logs are personal data: retention, notice and deletion rules need legal
review under the DPDP Act and Rules before launch.

## Code layout

`src/modules/assistant/`: `domain.ts` (limits, validation rules), `tools.ts` (wraps public
queries), `retrieval.ts`, `indexer.ts`, `llm.ts` (one provider interface, so the model can be
swapped), `service.ts`, `actions.ts` or a route handler for streaming. UI in
`src/components/assistant/`.

## Evaluation (before launch and on every change)

A versioned set of 60 to 100 real questions with expected answers and sources, written with
the stakeholder, including trick questions (hidden price, expired listing, investment advice,
injection attempts).

| Measure                                  | Target to agree                    |
| ---------------------------------------- | ---------------------------------- |
| Correct and supported answers            | High bar, set with the stakeholder |
| Invented property, price or private data | Zero (release blocker)             |
| Correct refusals                         | All refusal cases                  |
| Cost per conversation, p95 latency       | Within budget                      |

After launch: share of chats ending in an enquiry, thumbs-down rate, handoff rate, cost per
qualified enquiry.

## Groundwork before phase 3

- Phase 1: `jobs` table and worker (built for alerts, reused for reindexing); start
  collecting real visitor questions from calls and WhatsApp.
- Phase 2: the stakeholder writes FAQ answers and the first knowledge documents.
- All phases: public data only through `public-queries.ts`, so tools can reuse it.

## Out of scope for the first assistant

Voice, file uploads from visitors, booking site visits, writing to the CRM, multilingual
answers, answers about properties we do not list.
