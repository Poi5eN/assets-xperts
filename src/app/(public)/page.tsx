import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { WhyUsShowcase } from "@/components/about/why-us-showcase";
import { InsightCover } from "@/components/news/insight-cover";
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
        <ul className="mt-7 grid gap-6 md:grid-cols-3">
          {latestInsights.map((brief, idx) => {
            const cleanSummary = decodeSummary(brief.summary);

            return (
              <li key={brief.id}>
                <Reveal delayMs={idx * 60} className="h-full">
                  <article className="group border-line bg-paper hover:border-teal/50 flex h-full flex-col overflow-hidden rounded-2xl border shadow-[0_1px_2px_rgba(16,24,23,0.04)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-18px_rgba(12,60,56,0.28)]">
                    <InsightCover
                      src={brief.imageUrl}
                      fallbackIndex={idx}
                      sourceLabel={brief.sourceName}
                    />

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="text-muted text-xs font-medium tabular-nums">
                          {formatTimeAgo(brief.sourcePublishedAt)}
                        </div>

                        <h3 className="display text-ink group-hover:text-teal mt-2 line-clamp-2 text-lg leading-snug font-semibold transition-colors">
                          {brief.headline}
                        </h3>

                        <p className="text-muted mt-2 line-clamp-2 text-sm leading-relaxed">
                          {cleanSummary}
                        </p>
                      </div>

                      <div className="border-line/80 mt-4 border-t pt-3">
                        {brief.originalUrl ? (
                          <a
                            href={brief.originalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-teal hover:text-teal-dark decoration-teal/40 hover:decoration-teal inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4 transition-colors"
                          >
                            <span>Read at {brief.sourceName}</span>
                            <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
                          </a>
                        ) : (
                          <Link
                            href="/insights"
                            className="text-teal hover:text-teal-dark decoration-teal/40 hover:decoration-teal inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4 transition-colors"
                          >
                            <span>Read brief</span>
                            <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
                          </Link>
                        )}
                      </div>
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
      {/* 1. Full-viewport banner: full 100dvh behind transparent scroll-transition navbar */}
      <section className="bg-ink relative flex min-h-dvh flex-col overflow-hidden text-white">
        <Image
          src="/images/commercial/hero-tower.jpg"
          alt="Glass commercial office towers managed across Delhi NCR"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="from-ink/70 via-transparent to-transparent absolute inset-0 bg-linear-to-b" />
        <div className="from-ink/95 via-ink/55 to-ink/20 absolute inset-0 bg-linear-to-t" />
        <div className="from-ink/75 via-ink/25 absolute inset-0 bg-linear-to-r to-transparent" />

        <div className="shell rise relative flex flex-1 flex-col justify-end pt-24 pb-10 sm:pt-28 sm:pb-14 lg:pb-16">
          <div className="grid flex-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 lg:self-end">
              <p className="text-xs font-semibold tracking-[0.18em] text-emerald-300 uppercase">
                Delhi NCR · Commercial Real Estate
              </p>
              <h1 className="display mt-2.5 max-w-3xl text-4xl sm:text-5xl lg:text-6xl">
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

            <aside className="lg:col-span-4 lg:self-end">
              <div className="border-t border-white/25 pt-5">
                <p className="text-base leading-snug font-medium text-white sm:text-lg">
                  {homeCopy.contactBand.title}
                </p>
                <div className="mt-3.5 flex flex-wrap items-center gap-4">
                  <Link
                    href="/contact"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
                  >
                    <span>{homeCopy.contactBand.primaryCta}</span>
                    <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
                  </Link>
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-medium text-white/80 underline underline-offset-4 transition-colors hover:text-white"
                    >
                      {site.whatsappLabel}
                    </a>
                  )}
                </div>
              </div>
            </aside>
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

      {/* 4. What we do: clockwise 2x2 connected journey */}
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

      {/* 5. Why Assets Xperts */}
      <section
        className="bg-sand border-line border-b py-12 lg:py-16"
        aria-labelledby="about-why-h"
      >
        <WhyUsShowcase
          title={aboutPageCopy.whyUs.title}
          boldSuffix={aboutPageCopy.whyUs.boldSuffix}
          subtitle={aboutPageCopy.whyUs.subtitle}
          items={aboutPageCopy.whyUs.items}
        />
      </section>

      {/* 6. Client Relationships */}
      <Suspense fallback={null}>
        <HomeRelationshipsSection relationshipsPromise={relationshipsPromise} />
      </Suspense>

      {/* 7. Insights: Today in real estate */}
      <Suspense fallback={<InsightsGridSkeleton count={3} />}>
        <HomeInsightsSection insightsPromise={insightsPromise} />
      </Suspense>
    </main>
  );
}
