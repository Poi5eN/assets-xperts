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
            <p className="mt-6 whitespace-pre-line text-md leading-relaxed">{aboutPageCopy.intro.lead}</p>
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

      {/* 3. Why Assets Xperts */}
      <section
        className="bg-sand border-line border-t py-12 lg:py-16"
        aria-labelledby="about-why-h"
      >
        <div className="shell">
          <SectionHeader
            id="about-why-h"
            title={aboutPageCopy.whyUs.title}
            boldSuffix={aboutPageCopy.whyUs.boldSuffix}
          />
          <ul className="border-line divide-line mt-8 divide-y border-y">
            {aboutPageCopy.whyUs.items.map((item) => (
              <li key={item.lead} className="flex items-start gap-3 py-4">
                <CheckCircleIcon className="text-teal mt-0.5 size-5 shrink-0" />
                <p className="text-base leading-relaxed">
                  <strong className="font-semibold">{item.lead}</strong>{" "}
                  <span className="text-muted">{item.detail}</span>
                </p>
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
