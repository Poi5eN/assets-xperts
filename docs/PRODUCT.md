# Product spec, version 0.3

Sources: meeting of 26 November 2026; stakeholder review of wireframes (29 November);
stakeholder meeting of 30 November 2026. Items marked **(open)** are not confirmed; see
`STAKEHOLDER_QUESTIONS.md`.

## Problem and goal

Assets Xperts is a commercial **asset manager** in Delhi NCR. It is not a broker or a
consultant; brokers are its channel partners. The old website is down and brokers are
asking for it, so the first goal is **to be live quickly with the content available now**,
then add insights, the assistant and notifications.

The website must show a small portfolio (about 8 to 10 properties) attractively, make the
business model obvious, and turn visits into enquiries by form or WhatsApp.

## Audiences (stakeholder, 30 November)

| Group                      | Who                                                                                     | What they want from the site                         |
| -------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Brokers (channel partners) | Leasing brokers; sale and purchase brokers; brokers who do both. Commercial only        | See our inventory, share it with clients, contact us |
| Investors and owners       | Buyers of pre-leased assets; sellers; owners who want their building leased and managed | Assets for sale; a reason to hand us their building  |
| Occupiers                  | Companies looking for office or commercial space                                        | Available space, facts, a quick way to enquire       |
| Design and build partners  | Interior contractors, architects, design-and-build firms                                | Understand our interiors work; contact us            |

All groups are served from the home page. No visitor accounts.

## Services (as described by the stakeholder on 30 November)

1. **Acquire, upgrade, lease and sell:** buy commercial property, invest in it, lease it,
   then sell it as a pre-leased asset.
2. **Leasing and asset management under mandate:** owners keep their title and authorise
   us (MOU) to manage, lease and look after the asset; we take it to our broker network.
3. **Sale of pre-leased assets:** own or authorised properties that already have tenants.
4. **Interiors, design and build:** fit-outs, usually for the incoming tenant.

Wording on the site still needs the stakeholder's approval of `docs/COPY.md`.
"We are professionals who understand the industry", never "advisors" or "consultants".

## Listing rules

- Only owned or authorised (MOU) commercial property. No market listings, no residential.
- **For sale = pre-leased assets only.** A sale offering cannot be published unless the
  property is marked pre-leased. Selling vacant property would make us brokers.
- For lease = owned or authorised property. The same property can later also go on sale.
- About 8 to 10 live properties: no infinite scroll, no heavy search.
- **Delivered** shows work completed, tagged **Leased**, **Sold**, **Asset managed** or
  **Interiors delivered**. Shown as a horizontal strip; selecting one opens basic details:
  2 or 3 photos, building name, location, area, what we delivered, when.
- The owner's agreed amount, owner identity and tenant identity are confidential unless an
  admin marks a tenant description public (for example "Multinational technology tenant").

## Pages

| Page                    | Release | Notes                                                   |
| ----------------------- | ------- | ------------------------------------------------------- |
| Holding page            | Day 1   | Logo, one-line description, phone, WhatsApp, email      |
| Home                    | Launch  | See `DESIGN.md`                                         |
| For lease, For sale     | Launch  | Small grid with filters                                 |
| Delivered               | Launch  | Strip on home, full page with tags                      |
| Property                | Launch  | Offerings, facts, gallery, map, enquiry                 |
| About and services      | Launch  | Four services, how an MOU works, who we work with       |
| Contact, Privacy, Terms | Launch  | Form, WhatsApp, map                                     |
| Insights (news)         | Phase 2 | Same-day real estate news briefs with links; newsletter |
| Assistant               | Phase 3 | `ASSISTANT.md`                                          |
| Follow updates          | Phase 4 | WhatsApp, SMS or email notifications                    |

## Visitor stories

| ID  | Story                    | Acceptance criteria                                                                                           | Release                                |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| V1  | Understand the business  | First screen says what we do and that we are not brokers, with two actions; readable at 390px                 | Launch                                 |
| V2  | Find my path             | Home has entries for occupiers, brokers, owners and investors; each leads to listings, a section or a form    | Launch                                 |
| V3  | See available space      | Lease and sale lists with city, type, minimum area filters; sale cards show "Pre-leased"                      | Launch                                 |
| V4  | Judge a property fast    | Area, availability, type, location and price status above any prose                                           | Launch                                 |
| V5  | See delivered work       | Strip of delivered properties with tags; selecting one shows photos and basic details without leaving home    | Launch                                 |
| V6  | Enquire                  | Form (name, I am a…, phone, email, message, consent) or WhatsApp with a prefilled message naming the property | Launch                                 |
| V7  | Share as a broker        | One tap shares a property link by WhatsApp or the share sheet                                                 | Launch                                 |
| V8  | Never see private data   | No owner terms, owner or tenant identity, hidden price or hidden address in page data                         | Launch                                 |
| V9  | Read today's market news | Insights shows briefs published the same day as the source, newest first, each with a link to the source      | Phase 2                                |
| V10 | Follow updates           | Subscribe with consent; receive updates; unsubscribe in one step                                              | Phase 2 email, Phase 4 WhatsApp or SMS |
| V11 | Ask the assistant        | Answers from listings and uploaded documents with sources; says when it does not know; offers a person        | Phase 3                                |

## Staff stories

| ID  | Story                           | Acceptance criteria                                                                           | Release |
| --- | ------------------------------- | --------------------------------------------------------------------------------------------- | ------- |
| A1  | Draft and publish listings      | Built. Publish needs summary, cover photo, offering or delivery, ownership basis              | Built   |
| A2  | Sale only for pre-leased assets | Publishing a sale offering is refused unless the property is pre-leased                       | Launch  |
| A3  | Record delivered work           | Delivery types Leased, Sold, Asset managed, Interiors delivered; interiors needs no offering  | Launch  |
| A4  | Hear about new enquiries        | Email (and WhatsApp when available) to named people within 5 minutes; failures retried, shown | Launch  |
| A5  | Owner terms, lists, users       | Built                                                                                         | Built   |
| A6  | Publish news the same day       | Feeds collected every 30 minutes; drafts with a short summary in our words; one-tap publish   | Phase 2 |
| A7  | Upload assistant documents      | Upload PDF or text, set "as of" date, publish or withdraw; searchable within 5 minutes        | Phase 3 |
| A8  | Send updates to followers       | Choose items, preview, send to opted-in followers; see delivery and opt-outs                  | Phase 4 |
| A9  | Reset passwords                 | Self-service change; admin-triggered reset; old sessions ended                                | Launch  |

## Permissions

| Action                                                                           | Visitor | Editor | Admin |
| -------------------------------------------------------------------------------- | ------- | ------ | ----- |
| Browse, enquire, subscribe, use the assistant                                    | Yes     | Yes    | Yes   |
| Listings, deliveries, photos, enquiries, news, documents                         | No      | Yes    | Yes   |
| Owner terms, users, lists, alert recipients, send to followers, assistant budget | No      | No     | Yes   |

## States and edge cases

| Case                                      | Behaviour                                                       |
| ----------------------------------------- | --------------------------------------------------------------- |
| No properties for lease or sale           | Hide that section on home; the page explains and offers contact |
| Property with few or phone-quality photos | Show what exists, never stock images of other buildings         |
| Unknown, draft or archived property       | 404 with a route back                                           |
| MOU expired                               | Offerings and enquiry hide; delivered history stays             |
| News feed down or no news today           | Show latest published briefs with their dates; admin warning    |
| News source removes an article            | Link check flags it; editor unpublishes                         |
| Alert or notification delivery fails      | Enquiry saved; failure visible and retried                      |
| WhatsApp unavailable on device            | Link opens WhatsApp Web; phone and form stay visible            |
| Bot spam or flood on forms                | Hidden field, rate limit, fake success for bots                 |

## Metrics

| Type       | Metric                                                                                 | Business link      |
| ---------- | -------------------------------------------------------------------------------------- | ------------------ |
| North Star | Qualified enquiries per month (form, WhatsApp, assistant handoff) by audience          | Deals and mandates |
| Leading    | Property view to enquiry rate; WhatsApp taps; owner enquiries; followers gained        | Pipeline           |
| Lagging    | Site visits arranged, leases and sales closed, new mandates signed from the site       | Revenue            |
| Guardrail  | First response time, spam share, stale listings, news published same day, mobile speed | Trust              |

## Dependencies

Content for 8 to 10 properties (best available photos); approved copy; logo files; real
phone and WhatsApp numbers; who receives enquiries; domain and hosting; legal text; news
source terms; WhatsApp Business account (phase 4).

## Out of scope

Visitor or broker accounts, market listings, residential, payments, mobile app, 3D tours,
map search, multiple languages, investment return projections.
