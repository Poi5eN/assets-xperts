import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { AboutDeliveredCarousel } from "@/components/property/about-delivered-carousel";
import { LifecycleChain } from "@/components/property/lifecycle-chain";
import { ArrowRightIcon, CheckCircleIcon } from "@/components/ui/icons";
import { DeliveredStripSkeleton } from "@/components/ui/loading";
import { SectionHeader } from "@/components/ui/section-header";
import { aboutPageCopy } from "@/content/about";
import { listingsForSection } from "@/modules/listings/page-data";

export const metadata: Metadata = {
  title: "About",
  description: aboutPageCopy.intro.lead,
};

async function AboutDeliveredSection() {
  const { results } = await listingsForSection("delivered", {});
  return <AboutDeliveredCarousel items={results.items} />;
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
            <p className="border-teal text-ink mt-5 border-l-2 pl-4 text-base font-semibold leading-relaxed">
              {aboutPageCopy.intro.punchline}
            </p>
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

      {/* 2. What we do: four connected steps */}
      <section className="shell py-12 lg:py-16" aria-labelledby="about-what-h">
        <SectionHeader
          id="about-what-h"
          title={aboutPageCopy.whatWeDo.title}
          boldSuffix={aboutPageCopy.whatWeDo.boldSuffix}
          subtitle={aboutPageCopy.whatWeDo.subtitle}
        />
        <LifecycleChain steps={aboutPageCopy.whatWeDo.steps} />
      </section>

      {/* 3. Why Assets Xperts: warm asymmetric architectural showcase */}
      <section
        className="bg-sand border-line border-t py-14 lg:py-20"
        aria-labelledby="about-why-h"
      >
        <div className="shell grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="bg-teal flex flex-col justify-between gap-6 rounded-2xl p-8 text-white lg:sticky lg:top-24 lg:col-span-5 lg:p-10">
            <div>
              <p className="text-xs font-semibold text-white/80">The Assets Xperts difference</p>
              <h2 id="about-why-h" className="display mt-3 text-3xl text-white sm:text-4xl">
                {aboutPageCopy.whyUs.title}{" "}
                <span className="font-bold">{aboutPageCopy.whyUs.boldSuffix}</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/90">
                One accountable partner from acquisition and interior upgrade to leasing and
                pre-leased exit.
              </p>
            </div>
            <div>
              <Link
                href="/contact"
                className="bg-paper text-ink hover:bg-sand btn inline-flex items-center gap-2"
              >
                <span>Discuss your building</span>
                <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {aboutPageCopy.whyUs.items.map((item, idx) => (
              <li
                key={item.lead}
                className="border-line bg-paper hover:border-teal/50 flex flex-col justify-between gap-4 rounded-xl border p-6 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="bg-sand border-line text-teal inline-flex size-9 items-center justify-center rounded-lg border">
                    <CheckCircleIcon className="size-5" />
                  </span>
                  <span className="display text-teal/35 text-2xl font-bold tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <div>
                  <h3 className="text-ink text-base font-semibold leading-snug">{item.lead}</h3>
                  <p className="text-muted mt-1.5 text-sm leading-relaxed">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Delivered across Delhi NCR carousel */}
      <Suspense fallback={<DeliveredStripSkeleton />}>
        <AboutDeliveredSection />
      </Suspense>
    </main>
  );
}
