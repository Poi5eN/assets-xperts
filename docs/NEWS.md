# Insights: same-day real estate news

The stakeholder wants market news on the site **the same day** it appears in sources such
as ET Realty or HT Realty, as a short brief with a link to the original (like a news-in-
brief app), to show that Assets Xperts understands the industry. Later, followers are
notified.

## Principle: automate collection, keep a human on publish

Collecting and drafting is automated so speed does not depend on someone reading news all
day. A person approves each brief in one tap, because an AI summary that misstates a
regulation or a deal is published under the company's name.

```
feeds (every 30 min) -> new items de-duplicated -> relevance filter (commercial, NCR,
policy) -> draft brief in our words -> editor notified -> one-tap publish -> Insights
page, home block, daily email digest (phase 2), WhatsApp or SMS (phase 4)
```

## Sources

- Start with RSS feeds that publishers offer, such as ET Realty's commercial and regulatory
  feeds. Configure sources in admin; never scrape pages that do not offer a feed.
- Check each source's terms before enabling it. Record the check in `news_sources`.

## What we publish (copyright)

Per item: the source's headline, a **one or two sentence summary written fresh** (never
the article's paragraphs, never more than about 40 words), source name, original
publication time, and a link to the article. No article text, no images from the source.
Our optional one-line "why it matters" comment is labelled as ours.

## Data

| Table          | Fields                                                                                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `news_sources` | name, feed URL, enabled, terms checked on, notes                                                                                                                                        |
| `news_items`   | source, original URL (unique), headline, published at (source), summary, our note, tags, status (new, draft, published, rejected), relevance score, created, published by, published at |
| `subscribers`  | channel (email, WhatsApp, SMS), address, consent text version, consented at, verified at, unsubscribed at                                                                               |
| `jobs`         | shared: feed polling, drafting, digests, notifications                                                                                                                                  |

## Rules and states

- Draft summaries are generated with a small, cheap model call per item, capped in length,
  and only for items that pass the relevance filter.
- Items older than 24 hours when found are kept as drafts but marked "late".
- A feed that fails 3 times in a row shows a warning in admin.
- Editors can publish, edit the summary, or reject. Published items can be unpublished.
- Measure: share of relevant items published the same day; median minutes from source to
  publish.

## Notifications

Phase 2: email digest with double opt-in and one-click unsubscribe.
Phase 4: WhatsApp or SMS through a provider. WhatsApp business messages need explicit
opt-in, approved templates and per-message fees; SMS in India needs sender and template
registration. Both are costs and lead times to confirm before promising "real time".

## Not in scope

Automatic publishing without review, full articles, comments, paywalled sources.
