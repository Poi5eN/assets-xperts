import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { AvailableTabs } from "@/components/property/available-tabs";
import { DeliveredStrip } from "@/components/property/delivered-strip";
import { LifecycleChain } from "@/components/property/lifecycle-chain";
import { RelationshipsMarquee } from "@/components/property/relationships-marquee";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  HandshakeIcon,
  KeyRoundIcon,
  RulerIcon,
  TrendingUpIcon,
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
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {latestInsights.map((brief, idx) => (
            <li key={brief.id}>
              <Reveal delayMs={idx * 60} className="h-full">
                <article className="border-line bg-paper hover:border-teal/60 flex h-full flex-col justify-between overflow-hidden rounded-xl border transition-colors duration-200">
                  <div>
                    <div className="bg-sand/65 border-line flex items-center justify-between gap-2 border-b px-5 py-3 text-xs">
                      <span className="text-teal font-semibold">{brief.sourceName}</span>
                      <span className="text-muted font-medium tabular-nums">
                        {formatTimeAgo(brief.sourcePublishedAt)}
                      </span>
                    </div>
                    <div className="p-5 sm:p-6">
                      <h3 className="display text-ink text-lg font-semibold leading-snug">
                        {brief.headline}
                      </h3>
                      <p className="text-muted mt-2.5 text-sm leading-relaxed">{brief.summary}</p>
                    </div>
                  </div>
                  <div className="border-line bg-sand/30 border-t px-5 py-3.5 sm:px-6">
                    {brief.originalUrl ? (
                      <a
                        href={brief.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal hover:text-teal-dark group inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
                      >
                        <span>Read at {brief.sourceName}</span>
                        <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                      </a>
                    ) : (
                      <Link
                        href="/insights"
                        className="text-teal hover:text-teal-dark group inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
                      >
                        <span>Read brief</span>
                        <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
                      </Link>
                    )}
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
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
      <section className="bg-ink relative flex min-h-[calc(100dvh-4.5rem)] flex-col justify-end overflow-hidden text-white">
        <Image
          src="/images/commercial/hero-tower.jpg"
          alt="Glass commercial office towers managed across Delhi NCR"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="from-ink/92 via-ink/55 to-ink/20 absolute inset-0 bg-linear-to-t" />
        <div className="from-ink/70 via-ink/20 absolute inset-0 bg-linear-to-r to-transparent" />

        <div className="shell rise relative py-10 sm:py-14 lg:py-16">
          <h1 className="display max-w-3xl text-4xl sm:text-5xl lg:text-6xl">
            {homeCopy.hero.headlineLight}{" "}
            <span className="font-bold">{homeCopy.hero.headlineBold}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-white/85 sm:text-lg">
            {homeCopy.hero.support}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-3">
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
            <a
              href="#available-now-h"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-white/85 transition-colors hover:text-white"
            >
              <span>{homeCopy.hero.scrollCue}</span>
              <ArrowDownIcon className="size-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. Available now: streamed independently */}
      <Suspense fallback={<ListingsGridSkeleton count={3} />}>
        <HomeAvailableSection overviewPromise={overviewPromise} />
      </Suspense>

      {/* 3. What we do: clockwise 2x2 connected journey */}
      <section className="bg-sand border-line border-y py-12 lg:py-16" aria-labelledby="services-h">
        <div className="shell">
          <SectionHeader
            id="services-h"
            title={homeCopy.services.title}
            boldSuffix={homeCopy.services.boldSuffix}
            subtitle={homeCopy.services.subtitle}
            action={{ label: "About our model", href: "/about" }}
          />
          <LifecycleChain steps={aboutPageCopy.whatWeDo.steps} />
        </div>
      </section>

      {/* 4. Who we work with: gentle architectural 6-column directory */}
      <section
        className="bg-paper border-line border-b py-10 lg:py-12"
        aria-labelledby="audiences-h"
      >
        <div className="shell">
          <SectionHeader id="audiences-h" title="Who" boldSuffix="we work with" />
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {homeCopy.audiences.map((item, idx) => {
              const Icon =
                item.icon === "investors"
                  ? TrendingUpIcon
                  : item.icon === "sellers"
                    ? KeyRoundIcon
                    : item.icon === "buyers"
                      ? BriefcaseIcon
                      : item.icon === "corporate"
                        ? BuildingIcon
                        : item.icon === "brokers"
                          ? HandshakeIcon
                          : RulerIcon;

              const iconTone =
                item.icon === "investors"
                  ? "text-teal"
                  : item.icon === "sellers"
                    ? "text-amber-700"
                    : item.icon === "buyers"
                      ? "text-emerald-700"
                      : item.icon === "corporate"
                        ? "text-sky-700"
                        : item.icon === "brokers"
                          ? "text-teal-dark"
                          : "text-stone-700";

              return (
                <li key={item.title}>
                  <Reveal delayMs={idx * 30} className="h-full">
                    <Link
                      href={item.href}
                      className="border-line bg-sand/55 hover:border-teal/50 hover:bg-sand group flex h-full flex-col items-center justify-center gap-3 rounded-xl border px-2.5 py-5 text-center transition-colors duration-200"
                    >
                      <span
                        className={`bg-paper border-line inline-flex size-10 items-center justify-center rounded-xl border transition-colors duration-200 group-hover:border-teal/40 ${iconTone}`}
                      >
                        <Icon className="size-5" />
                      </span>
                      <span className="text-ink group-hover:text-teal text-[13px] font-semibold tracking-tight whitespace-nowrap transition-colors">
                        {item.title}
                      </span>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 5. Our Clients & Relationships */}
      <Suspense fallback={null}>
        <HomeRelationshipsSection relationshipsPromise={relationshipsPromise} />
      </Suspense>

      {/* 6. Delivered strip: streamed independently */}
      <Suspense fallback={<DeliveredStripSkeleton />}>
        <HomeDeliveredSection overviewPromise={overviewPromise} />
      </Suspense>

      {/* 7. Insights block: streamed independently */}
      <Suspense fallback={<InsightsGridSkeleton count={3} />}>
        <HomeInsightsSection insightsPromise={insightsPromise} />
      </Suspense>

      {/* 9. Contact band */}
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
