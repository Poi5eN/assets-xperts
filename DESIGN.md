# Design

Direction: **clean, photo-led and light, modelled on the structure of broscorp.in** (the
stakeholder's preferred site), using Assets Xperts' own brand, photos and copy. Borrow
patterns and rhythm only; never its text, photos, logos or exact layouts.

Test for every screen: can a first-time visitor say what Assets Xperts does, and what to do
next, within five seconds?

## What we take from BrosCorp, and what we do better

| BrosCorp pattern                                                   | Use here                                        |
| ------------------------------------------------------------------ | ----------------------------------------------- |
| White pages, generous space, warm beige cards                      | Yes                                             |
| Full-width interior or building photography                        | Yes, real photos only                           |
| One sans family; light and bold weights mixed in one headline      | Yes                                             |
| Service tiles: tall photo, dark overlay, white title, one line     | Yes, for our three doors and confirmed services |
| Four beige "why us" cards with small icons                         | Yes, confirmed points only                      |
| Listing card: photo, beige body, name, location, area, pill button | Yes, plus status chip and price status          |
| Property page: overview icons, map, highlights, gallery, related   | Yes                                             |
| Dark four-column footer, floating WhatsApp button                  | Yes                                             |
| Logo walls of clients, developers and consultants                  | Only with written permission                    |
| Video testimonials                                                 | Only with permission; none at launch            |

Where BrosCorp falls short, and our fix:

- Property pages show no availability, price status or enquiry form: ours lead with offerings
  and keep "Enquire" visible.
- Hero photo appears slowly and the headline sits below it: ours shows the headline on the
  first screen, with a fast, sized hero image.
- Small light-grey body text: ours meets 4.5:1 contrast and 16px body text.
- Counters animate from zero: ours show real numbers immediately.

## Tokens (starting values, set in `src/app/globals.css`)

| Token    | Value     | Use                                                       |
| -------- | --------- | --------------------------------------------------------- |
| `paper`  | `#FFFFFF` | Page background                                           |
| `sand`   | `#F4F0EA` | Cards, alternate bands                                    |
| `stone`  | `#E6DCCD` | Pill buttons, dividers on sand                            |
| `ink`    | `#1A1A1A` | Text, footer background                                   |
| `muted`  | `#5B5B5B` | Secondary text (meets 4.5:1 on white and sand)            |
| `line`   | `#E4E0D8` | Borders                                                   |
| `teal`   | `#0F766E` | Brand: links, lease status, primary button. Use logo teal |
| `danger` | `#A62B1F` | Errors                                                    |

Check contrast after replacing any value. Rename old tokens (`deep`, `mist`, `lamp`) across
the code; do not keep two palettes.

## Type

- One family, self-hosted: Plus Jakarta Sans (or a similar geometric sans approved by the
  stakeholder). Headlines mix weight 300 with 700 on the key words.
- Scale: 14, 16, 18, 22, 28, 36, 48, 56. **Nothing under 12px**; body text 16px.
- Tabular figures for area, price and counts. Indian digit grouping for rupees.

## Shape and layout

- Radius: 8px controls, 16px cards and photos, full pill for small buttons and chips.
- Soft single shadow on photo cards only. No glass effects or gradient text.
- 8px spacing grid, content width 1200px, section padding 96px desktop, 56px mobile.

## Home page, in order

Copy for every block is in `docs/COPY.md`.

1. Header: logo, Delivered, For lease, For sale, About, Contact, one "Enquire" button.
   Mobile: logo, menu, button.
2. Hero: full-width real photo (static, or at most three slides that never auto-advance
   faster than every 7 seconds and pause on hover), headline and two actions visible on the
   first screen at 390px and 1440px.
3. Short centred statement of what we do.
4. Who we work with: four photo tiles with overlay (occupiers, brokers, owners and
   investors, interiors partners).
5. Available now: lease and sale tabs with listing cards and counts. Hidden when empty.
6. What we do: four sand cards (the four services).
7. How it works for owners: four numbered steps in one row (stacked on mobile).
8. Delivered: horizontal strip of cards with tags (Leased, Sold, Asset managed, Interiors
   delivered). Swipe or arrow buttons; selecting a card opens a drawer (bottom sheet on
   mobile) with 2 or 3 photos, name, location, area, what we delivered, month. The drawer
   has its own URL fragment so it can be shared, closes with Escape, and returns focus.
9. Company facts: verified figures with an "as of" date. Hidden if none.
10. Insights (phase 2): three latest briefs with source and time.
11. Contact band, then the dark footer.

Floating controls: one round button bottom right. Before phase 3 it opens WhatsApp; from
phase 3 it opens a small menu (Chat with assistant, WhatsApp). Never two floating buttons.

Follow prompt (phase 2 email, phase 4 WhatsApp): a small dismissible card at the bottom of
the screen after the visitor has read half a page or spent 40 seconds, once per visitor
every 30 days. No full-screen pop-ups and no exit-intent overlays: they block content and
hurt trust on mobile.

## Listing page

Photo hero with title; filters (city, type, minimum area, lease or sale) as chips with a
mobile filter sheet; three-column cards: photo, status chip, name, micro-market, area, price
or "Price on request", pill "View". Empty and no-match states.

## Property page

Title and short description; offerings table (unit, area, available from, price status,
Enquire); overview icons (type, location, area, year built); map (approximate unless the full
address is allowed); highlights with icons; gallery; related properties. Sticky enquiry card
on desktop; bottom bar (Call, WhatsApp, Enquire) on mobile.

## Other pages

About: statement beside a photo, four services, MOU steps, who we work with; team only with consent.
Insights: list of briefs (headline, two-line summary, source, time ago, external link icon), date dividers, subscribe card. Contact: form beside a photo, then
map. Owners and channel partner pages: short explanation, steps, form.

## Motion

Fade and rise 16px once on scroll; 1.04x image zoom on card hover; carousels by swipe and
buttons, never auto-scrolling logos without a pause control. 150ms feedback, 250 to 400ms
layout, 800ms maximum. Content is visible before any animation. Honour reduced motion.

## Performance and access (release gates)

- Largest contentful paint 2.5s or less, layout shift 0.1 or less, on mid-range mobile.
- Images through `next/image` with real `sizes`; hero image prioritised; no hot-linked images.
- Contrast 4.5:1 for text, including over photos (keep overlays). Visible focus. Targets
  44px or more. Every meaningful image described.
- At most one fixed bar on mobile; floating buttons never cover an action.

## Photography

Only real photos on live listings. Stock or generated images are allowed in development,
labelled "Sample image". Per property: exterior, entrance, lobby, empty floor, amenities,
parking, floor plan. Landscape, 2400px or wider.
