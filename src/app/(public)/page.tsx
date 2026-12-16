import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { AvailableTabs } from "@/components/property/available-tabs";
import { DeliveredStrip } from "@/components/property/delivered-strip";
import { LifecycleChain } from "@/components/property/lifecycle-chain";
import { RelationshipsMarquee } from "@/components/property/relationships-marquee";
import {
  ArrowRightIcon,
  // Preserved for future Who We Work With re-enable:
  // BriefcaseIcon,
  // BuildingIcon,
  // HandshakeIcon,
  // KeyRoundIcon,
  // RulerIcon,
  // TrendingUpIcon,
} from "@/components/ui/icons";
import {
  DeliveredStripSkeleton,
  InsightsGridSkeleton,
  ListingsGridSkeleton,
} from "@/components/ui/loading";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { aboutPageCopy } from "@/content/about";
import { homeCopy } from "@/content/home";
import { holdingCopy, site, whatsappUrl } from "@/content/site";
import { homeData } from "@/modules/listings/page-data";
import { formatTimeAgo } from "@/modules/news/domain";
import { publicInsights } from "@/modules/news/page-data";
import { publicRelationships } from "@/modules/relationships/page-data";

function HoldingView() {
  const phone = process.env.CONTACT_PHONE?.trim() || undefined;
  const email = process.env.CONTACT_EMAIL?.trim() || undefined;
  const waHref = whatsappUrl(phone, site.whatsappGeneralMessage);

  return (
    <main id="main" className="bg-sand flex min-h-dvh items-center justify-center px-5 py-16">
      <div className="panel max-w-xl text-center">
        <Image
          src={site.logoSrc}
          alt={`${site.name} — ${site.tagline}`}
          width={210}
          height={32}
          priority
          className="mx-auto h-8 w-auto"
        />
        <h1 className="display mt-8 text-3xl sm:text-4xl">{holdingCopy.title}</h1>
        <p className="text-muted mt-4 leading-relaxed">{holdingCopy.subtitle}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {phone && (
            <a href={`tel:${phone.replace(/\s+/g, "")}`} className="btn btn-quiet">
              Call {phone}
            </a>
          )}
          {waHref && (
            <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-primary">
              {site.whatsappLabel}
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className="btn btn-quiet">
              {email}
            </a>
          )}
          {!phone && !email && (
            <Link href="/contact" className="btn btn-primary">
              Enquire
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}

async function HomeAvailableSection({
  overviewPromise,
}: {
  overviewPromise: ReturnType<typeof homeData>;
}) {
  const overview = await overviewPromise;
  const lease = overview.find((s) => s.section === "lease") ?? { total: 0, items: [] };
  const sale = overview.find((s) => s.section === "sale") ?? { total: 0, items: [] };
  return <AvailableTabs lease={lease} sale={sale} />;
}

async function HomeDeliveredSection({
  overviewPromise,
}: {
  overviewPromise: ReturnType<typeof homeData>;
}) {
  const overview = await overviewPromise;
  const delivered = overview.find((s) => s.section === "delivered") ?? { total: 0, items: [] };
  return <DeliveredStrip items={delivered.items} />;
}

async function HomeRelationshipsSection({
  relationshipsPromise,
}: {
  relationshipsPromise: ReturnType<typeof publicRelationships>;
}) {
  const items = await relationshipsPromise;
  if (items.length === 0) return null;

  return (
    <section
      className="bg-paper border-line border-b py-10 lg:py-14"
      aria-labelledby="relationships-h"
    >
      <div className="shell">
        <SectionHeader
          id="relationships-h"
          title="Our Clients &"
          boldSuffix="Relationships"
          subtitle="Organisations we have worked with"
        />
        <RelationshipsMarquee items={items} />
      </div>
    </section>
  );
}

const INSIGHT_COVERS = [
  "/images/commercial/campus-building.jpg",
  "/images/commercial/lobby-glass.jpg",
  "/images/commercial/office-interior-1.jpg",
] as const;

function decodeSummary(text: string): string {
  return text
    .replaceAll("&#8377;", "₹")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&rsquo;", "’")
    .replaceAll("&lsquo;", "‘")
    .replace(/\s+/g, " ")
    .trim();
}

async function HomeInsightsSection({
  insightsPromise,
}: {
  insightsPromise: ReturnType<typeof publicInsights>;
}) {
  const latestInsights = await insightsPromise;

  return (
    <section className="shell py-10 lg:py-14" aria-labelledby="insights-h">
      <SectionHeader
        id="insights-h"
        title={homeCopy.insights.title}
        boldSuffix={homeCopy.insights.boldSuffix}
        subtitle={homeCopy.insights.line}
        action={{ label: homeCopy.insights.link, href: "/insights" }}
      />
      {latestInsights.length === 0 ? (
        <div className="panel bg-sand mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-muted text-sm">
            Same-day commercial property and policy briefs will appear here once published.
          </p>
          <Link href="/insights" className="btn btn-quiet shrink-0">
            Subscribe to updates
          </Link>
        </div>
      ) : (
        <ul className="mt-7 grid gap-5 md:grid-cols-3">
          {latestInsights.map((brief, idx) => {
            const coverSrc = INSIGHT_COVERS[idx % INSIGHT_COVERS.length]!;
            const cleanSummary = decodeSummary(brief.summary);

            return (
              <li key={brief.id}>
                <Reveal delayMs={idx * 60} className="h-full">
                  <article className="group border-line bg-paper hover:border-teal/60 flex h-full flex-col justify-between rounded-xl border p-4 transition-colors duration-200">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-teal truncate font-semibold">{brief.sourceName}</span>
                        <span className="text-muted shrink-0 font-medium tabular-nums">
                          {formatTimeAgo(brief.sourcePublishedAt)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-start gap-3">
                        <h3 className="display text-ink min-w-0 flex-1 line-clamp-2 text-base font-semibold leading-snug">
                          {brief.headline}
                        </h3>
                        <div className="bg-sand border-line relative size-14 shrink-0 overflow-hidden rounded-lg border">
                          <Image src={coverSrc} alt="" fill sizes="56px" className="object-cover" />
                        </div>
                      </div>

                      <p className="text-muted mt-2.5 line-clamp-2 text-xs leading-relaxed sm:text-sm">
                        {cleanSummary}
                      </p>
                    </div>

                    <div className="border-line mt-3.5 border-t pt-2.5">
                      {brief.originalUrl ? (
                        <a
                          href={brief.originalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-teal hover:text-teal-dark inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 sm:text-sm"
                        >
                          <span>Read at {brief.sourceName}</span>
                          <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                        </a>
                      ) : (
                        <Link
                          href="/insights"
                          className="text-teal hover:text-teal-dark inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 sm:text-sm"
                        >
                          <span>Read brief</span>
                          <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                        </Link>
                      )}
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default async function HomePage() {
  await connection();
  if (process.env.HOLDING_PAGE === "true") {
    return <HoldingView />;
  }

  const overviewPromise = homeData();
  const insightsPromise = publicInsights(3);
  const relationshipsPromise = publicRelationships();
  const phone = process.env.CONTACT_PHONE?.trim() || undefined;
  const waHref = whatsappUrl(phone, site.whatsappGeneralMessage);

  return (
    <main id="main">
      {/* 1. Full-viewport banner: Header (4.5rem) + full-width Hero cover 100dvh on every screen size */}
      <section className="bg-ink relative flex min-h-[calc(100dvh-4.5rem)] flex-col overflow-hidden text-white">
        <Image
          src="/images/commercial/hero-tower.jpg"
          alt="Glass commercial office towers managed across Delhi NCR"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="from-ink/90 via-ink/50 to-ink/20 absolute inset-0 bg-linear-to-t" />
        <div className="from-ink/70 via-ink/20 absolute inset-0 bg-linear-to-r to-transparent" />

        <div className="shell rise relative flex flex-1 flex-col justify-end py-10 sm:py-14 lg:py-16">
          <div className="grid flex-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 lg:self-end">
              <h1 className="display max-w-3xl text-4xl sm:text-5xl lg:text-6xl">
                {homeCopy.hero.headlineLight}{" "}
                <span className="font-bold">{homeCopy.hero.headlineBold}</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base text-white/85 sm:text-lg">
                {homeCopy.hero.support}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={homeCopy.hero.primaryCta.href} className="btn btn-primary group">
                  <span>{homeCopy.hero.primaryCta.label}</span>
                  <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
                </Link>
                <Link
                  href={homeCopy.hero.secondaryCta.href}
                  className="bg-paper text-ink hover:bg-sand btn"
                >
                  {homeCopy.hero.secondaryCta.label}
                </Link>
              </div>
            </div>

            {/* Preserved for future re-enable:
            <div className="lg:col-span-4 lg:flex lg:justify-end lg:self-center">
              <nav
                aria-label="Browse properties"
                className="flex flex-wrap gap-2.5 lg:flex-col lg:items-end"
              >
                {homeCopy.hero.quickLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group inline-flex min-w-36 items-center justify-between gap-2.5 rounded-full border border-white/30 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-[background-color,border-color] duration-200 hover:border-white/55 hover:bg-white/25"
                  >
                    <span>{item.label}</span>
                    <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </nav>
            </div>
            */}
          </div>
        </div>
      </section>

      {/* 2. Available now: For lease + For sale */}
      <Suspense fallback={<ListingsGridSkeleton count={3} />}>
        <HomeAvailableSection overviewPromise={overviewPromise} />
      </Suspense>

      {/* 3. Recently delivered */}
      <Suspense fallback={<DeliveredStripSkeleton />}>
        <HomeDeliveredSection overviewPromise={overviewPromise} />
      </Suspense>

      {/* 4. What we do: clockwise 2x2 connected journey on subtle tinted backdrop */}
      <section
        className="bg-sand/75 border-line border-y py-12 lg:py-16"
        aria-labelledby="services-h"
      >
        <div className="shell">
          <SectionHeader
            id="services-h"
            title={homeCopy.services.title}
            boldSuffix={homeCopy.services.boldSuffix}
            action={{ label: "About our model", href: "/about" }}
          />
          <LifecycleChain steps={aboutPageCopy.whatWeDo.steps} />
        </div>
      </section>

      {/* 5. Our Clients & Relationships */}
      <Suspense fallback={null}>
        <HomeRelationshipsSection relationshipsPromise={relationshipsPromise} />
      </Suspense>

      {/* Who we work with & Our Clients & Relationships moved to /about — preserved here commented out
      <section className="bg-paper border-line border-b py-10 lg:py-12" aria-labelledby="audiences-h">
        ...
      </section>
      */}

      {/* 5. Insights block: streamed independently */}
      <Suspense fallback={<InsightsGridSkeleton count={3} />}>
        <HomeInsightsSection insightsPromise={insightsPromise} />
      </Suspense>

      {/* 6. Contact band */}
      <section className="shell py-12 lg:py-16">
        <Reveal>
          <div className="bg-sand border-line flex flex-col items-start justify-between gap-6 rounded-lg border p-8 sm:flex-row sm:items-center sm:p-10">
            <h2 className="display max-w-xl text-2xl sm:text-3xl">{homeCopy.contactBand.title}</h2>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="btn btn-primary group">
                <span>{homeCopy.contactBand.primaryCta}</span>
                <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
              </Link>
              {waHref && (
                <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-quiet">
                  {site.whatsappLabel}
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
