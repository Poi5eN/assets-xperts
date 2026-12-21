import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { TransformShowcase } from "@/components/about/transform-showcase";
import { WhyUsShowcase } from "@/components/about/why-us-showcase";
import { LifecycleChain } from "@/components/property/lifecycle-chain";
import { RelationshipsMarquee } from "@/components/property/relationships-marquee";
import { ArrowRightIcon } from "@/components/ui/icons";
import { SectionHeader } from "@/components/ui/section-header";
import { aboutPageCopy } from "@/content/about";
import { publicRelationships } from "@/modules/relationships/page-data";

export const metadata: Metadata = {
  title: "About",
  description: aboutPageCopy.intro.lead,
};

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
            <p className="mt-6 whitespace-pre-line text-base leading-relaxed sm:text-lg">
              {aboutPageCopy.intro.lead}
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

          <div className="bg-stone border-line relative aspect-[16/10] overflow-hidden rounded-xl border lg:col-span-6">
            <Image
              src="/images/static-properties/alphathum-exterior.jpg"
              alt="Grade-A commercial towers managed across Delhi NCR"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. We transform: prominent interactive before -> after showcase */}
      <section className="bg-paper border-line border-b py-12 lg:py-16">
        <div className="shell">
          <TransformShowcase
            title={aboutPageCopy.intro.transform.title}
            items={aboutPageCopy.intro.transform.items}
          />
        </div>
      </section>

      {/* 3. What we do: four connected stages */}
      <section
        className="bg-teal/[0.03] border-line border-b py-12 lg:py-16"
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

      {/* 4. Why Assets Xperts */}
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

      {/* 5. Our Clients & Relationships */}
      <Suspense fallback={null}>
        <AboutRelationshipsSection />
      </Suspense>
    </main>
  );
}
