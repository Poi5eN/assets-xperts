# Assets Xperts — Stakeholder Alignment, Building Master Dossier & Implementation Plan (18 Dec 2026)

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` (or `superpowers:subagent-driven-development`) to execute this plan task-by-task **only after explicit user approval**. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align the public Assets Xperts website (`assets-xperts`) 100% with the canonical 18 December 2026 stakeholder review (`MEETING6.md`, `CHANGES 2026 12 18.md`, `VERIFIED REQUIREMENTS 2026 12 18.md`, `Assets Xperts property master data.xlsx`), fix all misassigned building photos and factual errors across Delhi NCR properties, eliminate duplicate/fabricated/prohibited UI fields, unify the property detail experience into one crisp `lease | preleased` template, simplify enquiry/price-request forms, and resolve layout/copy mismatches before deployment.

**Architecture:** Preserve Next.js App Router (`16.4.6`), React 19, Drizzle/Postgres + Static JSON snapshot dual-mode (`static-mode.ts` / `static-store.ts` reading `src/data/static-snapshot.json`), splitting `EnquiryForm` (general `/contact`) from `PriceRequestForm` (property pages), enforcing `preLeased === true` at the domain/query boundary for all `For sale` offerings, making `Recently delivered` non-clickable snapshot cards, and replacing fragmented property sub-views with one responsive `PropertyDetail` template (`lease` vs `preleased` modes) with a dedicated floor-plan slot.

**Tech Stack:** Next.js `16.4.6` (`--webpack`), React `19.3.1`, TypeScript `5.9.3`, Tailwind CSS `4.3.5` (OKLCH paper/sand/ink/teal tokens), Zod `4.6.7`, Drizzle ORM `0.45.4`, Vitest `3.2.7`. Baseline verified: `npm test` passes (`2` test files, `30/30` tests green).

**Global Constraints:**

- Never invent lease terms (rent, lock-in, deposit, escalation, commencement date), built-up/carpet sq ft, tenant names, or metro distances; show `"Pending details"` / `"—"` until confirmed by stakeholder/team.
- Never display ROI (`grossYieldPercent` / `showRoi`), check ratio, or workstation count on public UI.
- Never add non-Delhi NCR buildings from background phone calls (`18 Dec 16:02` Pune mention was unrelated).
- Never publish copyrighted portal-watermarked images (Justdial / Magicbricks / 99acres) to live production without explicit team/owner replacement or license clearance.
- Never hard-delete unverified or legacy records — mark `is_active: false`.

---

## Task 1: Schema, Validation & Data Integrity Pipeline (`domain.ts`, `catalog.ts`, `static-snapshot.json`)

**Files:**

- Modify: `src/db/schema/catalog.ts`
- Modify: `src/modules/listings/domain.ts`
- Modify: `src/modules/listings/validation.ts`
- Modify: `src/modules/listings/public-queries.ts`
- Modify: `src/modules/shared/static-store.ts`
- Modify: `src/components/admin/property-form.tsx`
- Modify: `src/data/static-snapshot.json`
- Test: `tests/unit/domain.test.ts`

- [ ] **Step 1: Write failing unit tests for sale pre-leased gate & active status filtering**
      Add unit tests in `tests/unit/domain.test.ts` asserting `shouldExposeInSection` excludes `for_sale` offerings when `preLeased === false` and excludes `isActive === false` properties.
- [ ] **Step 2: Run `npm test` to confirm failure**
- [ ] **Step 3: Implement schema, pure domain helpers, `public-queries.ts`, `static-store.ts`, and `static-snapshot.json` data fixes**
  - Extend `SaleDealSummary` with `commencementDate?: string; commencementDatePublic?: boolean;`.
  - Enforce `preLeased === true` for `sale` in `public-queries.ts` & `static-store.ts`; remove `grossYieldPercent` from public display.
  - Clean `static-snapshot.json` per Building Master Dossier (remove Eros EF3 from `sale`, replace `"Klosi Supreme"` with `Barbeque Nation`, correct Iconic Corenthum -> BRAD Technologies 14th Floor 2,395 sq ft, Alphathum -> 27th Floor + Delivered entry, Cyber Park -> 28,500 sq ft + Delivered entry, MGF Metropolis Mall -> 18,000 sq ft / LGF / 614 sq ft, Reach 3 Roads -> 2nd Floor ~3,000 sq ft only in `sale`, Udyog Vihar -> `is_active: false`).
- [ ] **Step 4: Run `npm test` to verify pass**

---

## Task 2: Brand Tagline, Navigation, Global Width & Hero CTAs

**Files:**

- Modify: `src/app/globals.css`
- Modify: `src/content/site.ts`
- Modify: `src/content/home.ts`
- Modify: `src/components/site/header.tsx`
- Modify: `src/components/site/footer.tsx`
- Modify: `src/modules/enquiries/validation.ts`
- Test: `tests/unit/domain.test.ts`

- [ ] **Step 1: Write failing tests for `intentToAudience("have-building")`, `intentToAudience("want-to-buy")`, and 18 Dec `AUDIENCES` labels**
- [ ] **Step 2: Run `npm test` to confirm failure**
- [ ] **Step 3: Implement CSS container expansion (`max-w-[88rem]`), tagline updates, `navLinks` cleanup (remove Contact), Hero CTAs, and `validation.ts` intent mapping**
- [ ] **Step 4: Run `npm test` to verify pass**

---

## Task 3: Forms Split (`EnquiryForm` on `/contact` vs `PriceRequestForm` on Listing Pages)

**Files:**

- Modify: `src/components/property/enquiry-form.tsx`
- Create: `src/components/property/price-request-form.tsx`
- Modify: `src/app/(public)/contact/page.tsx`
- Test: `tests/unit/domain.test.ts`

- [ ] **Step 1: Add unit validation check for minimal `PriceRequestForm` payload (`name`, `phone/email`, `audience`, `propertySlug`, `consent`)**
- [ ] **Step 2: Implement `PriceRequestForm` (read-only building name, `You are` kept, zero Area/Location/Interested in/Share)**
- [ ] **Step 3: Update `/contact` & `EnquiryForm` with email/office address slot and exact 18 Dec options**
- [ ] **Step 4: Run `npm test` to verify pass**

---

## Task 4: Card Overhaul & Non-Clickable Delivered Snapshots

**Files:**

- Create: `src/components/property/delivered-snapshot-card.tsx`
- Modify: `src/components/property/listing-card.tsx`
- Modify: `src/components/property/delivered-strip.tsx`
- Modify: `src/components/property/section-page.tsx`
- Modify: `src/app/(public)/delivered/page.tsx`

- [ ] **Step 1: Build non-clickable `DeliveredSnapshotCard` (1 interior photo, Tenant, Building, Location, Area, `"Built to suit and leased"`, zero date/outcome/link)**
- [ ] **Step 2: Wire `DeliveredSnapshotCard` into `delivered-strip.tsx` and `/delivered` (`section-page.tsx`)**
- [ ] **Step 3: Update `ListingCard` (exterior photo only, clean title formula, remove `propertyType` badge/price/rent/delivered text)**
- [ ] **Step 4: Run `npm run typecheck && npm test`**

---

## Task 5: Unified `PropertyDetail` Page Template (`lease | preleased` Modes + Floor Plan Slot)

**Files:**

- Modify: `src/app/(public)/properties/[slug]/page.tsx`
- Create: `src/components/property/property-detail-view.tsx`
- Modify: `src/components/property/hero-mosaic-gallery.tsx`
- Modify: `src/components/property/compact-location-trigger.tsx`

- [ ] **Step 1: Enforce `notFound()` when a property has no open `lease` or `sale` offering (Delivered-only)**
- [ ] **Step 2: Build unified `PropertyDetailView` in exact 18 Dec section order (`Header/Overview/Map/Floor/Built-up & Carpet/Tenant on preleased/Nearby` -> `Gallery` -> `Dark Features` -> `Dark Lease Terms` -> `Floor Plan Slot` -> `Consideration + Price on request / PriceRequestForm`)**
- [ ] **Step 3: Run `npm run typecheck && npm test`**

---

## Task 6: About `"We transform"` Showcase, `Why Assets Xperts` & Home Section Order

**Files:**

- Modify: `src/content/about.ts`
- Modify: `src/content/home.ts`
- Create: `src/components/about/transform-showcase.tsx`
- Modify: `src/components/property/lifecycle-chain.tsx`
- Modify: `src/app/(public)/about/page.tsx`
- Modify: `src/app/(public)/page.tsx`

- [ ] **Step 1: Remove `workWithLine` (`"We work with investors..."`) from About and Home**
- [ ] **Step 2: Build interactive before->after `TransformShowcase` on `/about`**
- [ ] **Step 3: Update `LifecycleChain` images (18 Dec 17:21 topics) and remove `"Four connected stages..."`**
- [ ] **Step 4: Add `WhyUsShowcase`, `Social` preview strip, and optional top tagline banner onto Home (`page.tsx`) in exact order**

---

## Task 7: Brand Logos, Social Media & Building Media Cleanup

**Files:**

- Replace: `public/images/partners/brad.png` (`BRAD oneGROUP` / `BRAD Technologies` verified logo)
- Extract/Reassign: `AX Website Pictures/` assets -> clean `public/images/static-properties/*` + `static-snapshot.json`
- Modify: `src/app/(public)/social/page.tsx`

- [ ] **Step 1: Extract verified local PDF/PPTX/ZIP media (`Bhutani Alphathum` PDF p.1–3 including Tower C Floor Plan; `Logix Cyber-Park Latest.pptx` `image5.png` exterior & `image7.jpg` Tower A Floor Plan with yellow highlight removed; `IMG_20260423_161029`/`161040` clean suites; `Spaze Boulevard` PDF exterior & `Biryani Blues` ZIP `7.59.59 PM.jpeg`)**
- [ ] **Step 2: Fix cross-property photo swaps (`Ontic 7.43.30 PM` + Eros-bundled `7.52.24 (1)` & `7.52.26 PM` -> Alphathum; `Barbeque Nation 7.52.23–24 PM` -> EF3 Delivered only; `7.58.24 PM (3).jpeg` clean suite -> Iconic Corenthum; delete `eros-ef3-2.webp` Westside & `ffe9cc7f-1.jpg` ladder)**
- [ ] **Step 3: Polish `/social` page (remove fluff intro, keep 10–12 best items + live SociableKit embed slots)**

---

## Task 8: Final Verification Gate

- [ ] **Step 1: Run `cd assets-xperts && npm run check && STATIC_DATA_MODE=true npm run build`**
- [ ] **Step 2: Visual QA on `375px` and `1440px` across Home, About, Lease, Sale, Delivered, Contact, Insights, Social, and every Property Detail page.**
