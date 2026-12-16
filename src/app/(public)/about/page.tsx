import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

// Preserved for future re-enable:
// import { AboutDeliveredCarousel } from "@/components/property/about-delivered-carousel";
import { WhyUsShowcase } from "@/components/about/why-us-showcase";
import { LifecycleChain } from "@/components/property/lifecycle-chain";
import { RelationshipsMarquee } from "@/components/property/relationships-marquee";
import { ArrowRightIcon } from "@/components/ui/icons";
import { SectionHeader } from "@/components/ui/section-header";
import { aboutPageCopy } from "@/content/about";
// import { listingsForSection } from "@/modules/listings/page-data";
import { publicRelationships } from "@/modules/relationships/page-data";

export const metadata: Metadata = {
  title: "About",
  description: aboutPageCopy.intro.lead,
};

/* Preserved for future re-enable:
async function AboutDeliveredSection() {
  const { results } = await listingsForSection("delivered", {});
  return <AboutDeliveredCarousel items={results.items} />;
}
*/

async function AboutRelationshipsSection() {
  const items = await publicRelationships();
  if (items.length === 0) return null;

  return (
    <section
      className="bg-paper border-line border-t py-12 lg:py-16"
      aria-labelledby="about-relationships-h"
    >
      <div className="shell">
        <SectionHeader
          id="about-relationships-h"
          title="Our Clients &"
          boldSuffix="Relationships"
          subtitle="Organisations we have worked with"
        />
        <RelationshipsMarquee items={items} />
      </div>
    </section>
  );
}

export default async function AboutPage() {
  await connection();
  return (
    <main id="main">
      {/* 1. Introduction */}
      <section className="bg-sand border-line border-b py-12 lg:py-16">
        <div className="shell grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="display text-4xl sm:text-5xl">
              {aboutPageCopy.intro.title}{" "}
              <span className="font-bold">{aboutPageCopy.intro.titleBold}</span>
            </h1>
            <p className="mt-6 whitespace-pre-line text-md leading-relaxed">
              {aboutPageCopy.intro.lead}
            </p>
            <p className="text-muted mt-3 text-sm leading-relaxed sm:text-base">
              {aboutPageCopy.intro.workWithLine}
            </p>
            <div className="bg-paper border-line mt-6 rounded-xl border p-4 sm:p-5">
              <p className="text-teal text-xs font-semibold">{aboutPageCopy.intro.turnEyebrow}</p>
              <ul className="mt-3 flex flex-col gap-2">
                {aboutPageCopy.intro.turnStatements.map((line, idx) => (
                  <li
                    key={line}
                    className="border-line bg-sand/55 flex items-center gap-3 rounded-lg border px-3.5 py-2.5"
                  >
                    <span className="bg-teal/10 text-teal inline-flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="text-ink text-sm font-semibold sm:text-base">{line}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/lease" className="btn btn-primary group">
                <span>See space for lease</span>
                <ArrowRightIcon className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
              </Link>
              <Link href="/contact" className="btn btn-quiet">
                Talk to us
              </Link>
            </div>
          </div>

          <div className="bg-stone border-line relative aspect-[16/11] overflow-hidden rounded-lg border lg:col-span-6">
            <Image
              src="/images/commercial/office-interior-2.jpg"
              alt="Prepared commercial office interior managed by Assets Xperts"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. What we do: four connected steps on subtle tinted surface */}
      <section
        className="bg-teal/[0.03] border-line border-t py-12 lg:py-16"
        aria-labelledby="about-what-h"
      >
        <div className="shell">
          <SectionHeader
            id="about-what-h"
            title={aboutPageCopy.whatWeDo.title}
            boldSuffix={aboutPageCopy.whatWeDo.boldSuffix}
          />
          <LifecycleChain steps={aboutPageCopy.whatWeDo.steps} />
        </div>
      </section>

      {/* 3. Why Assets Xperts: interactive architectural showcase */}
      <section
        className="bg-sand border-line border-t py-12 lg:py-16"
        aria-labelledby="about-why-h"
      >
        <WhyUsShowcase
          title={aboutPageCopy.whyUs.title}
          boldSuffix={aboutPageCopy.whyUs.boldSuffix}
          subtitle={aboutPageCopy.whyUs.subtitle}
          items={aboutPageCopy.whyUs.items}
        />
      </section>

      {/* 4. Our Clients & Relationships (Delivered carousel commented out per meeting) */}
      <Suspense fallback={null}>
        <AboutRelationshipsSection />
      </Suspense>
      {/* <Suspense fallback={<DeliveredStripSkeleton />}>
        <AboutDeliveredSection />
      </Suspense> */}
    </main>
  );
}
