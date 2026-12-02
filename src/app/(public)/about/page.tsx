import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ArrowRightIcon, CheckCircleIcon, ChevronDownIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { homeCopy } from "@/content/home";
import { aboutCopy } from "@/content/pages";

export const metadata: Metadata = {
  title: "About",
  description: aboutCopy.positioning,
};

export default function AboutPage() {
  return (
    <main id="main">
      <section className="bg-sand border-line border-b py-10 lg:py-14">
        <div className="shell grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="display text-4xl sm:text-5xl">
              {aboutCopy.title} <span className="font-bold">{aboutCopy.titleBold}</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed">{aboutCopy.body}</p>
            <p className="text-muted mt-4 leading-relaxed">{aboutCopy.positioning}</p>
            <ul className="mt-6 grid gap-3">
              {aboutCopy.pillars.map((pillar) => (
                <li key={pillar.label} className="flex items-start gap-2.5 text-sm">
                  <CheckCircleIcon className="text-teal mt-0.5 size-4" />
                  <span>
                    <strong className="font-semibold">{pillar.label}:</strong>{" "}
                    <span className="text-muted">{pillar.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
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

          <div className="bg-stone relative aspect-[16/11] overflow-hidden rounded-2xl shadow-sm lg:col-span-6">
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

      <section className="shell py-14 lg:py-20" aria-labelledby="about-services-h">
        <SectionHeader
          id="about-services-h"
          title={homeCopy.services.title}
          boldSuffix={homeCopy.services.boldSuffix}
          subtitle={homeCopy.services.subtitle}
        />
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {homeCopy.services.items.map((service, idx) => (
            <li key={service.title}>
              <Reveal delayMs={idx * 45} className="h-full">
                <div className="border-line bg-sand flex h-full flex-col rounded-2xl border p-6">
                  <p className="text-teal text-sm font-bold tabular-nums">0{idx + 1}</p>
                  <h3 className="mt-3 text-lg font-semibold">{service.title}</h3>
                  <p className="text-muted mt-2 text-sm leading-relaxed">{service.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-sand border-line border-y py-14 lg:py-20" aria-labelledby="mou-h">
        <div className="shell">
          <SectionHeader
            id="mou-h"
            title={homeCopy.ownerSteps.title}
            boldSuffix={homeCopy.ownerSteps.boldSuffix}
            subtitle={homeCopy.ownerSteps.subtitle}
          />
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {homeCopy.ownerSteps.steps.map((step, idx) => (
              <li key={step}>
                <Reveal delayMs={idx * 45} className="h-full">
                  <div className="border-line bg-paper h-full rounded-2xl border p-6 shadow-xs">
                    <p className="text-teal text-sm font-bold tabular-nums">Step {idx + 1}</p>
                    <p className="mt-2 leading-relaxed font-medium">{step}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell py-14 lg:py-20" aria-labelledby="faq-h">
        <SectionHeader id="faq-h" title="Common" boldSuffix="questions" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {aboutCopy.faqs.map((item) => (
            <details
              key={item.q}
              className="group border-line bg-paper rounded-2xl border p-5 shadow-xs transition-colors open:bg-sand"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                <span>{item.q}</span>
                <ChevronDownIcon className="text-muted size-4 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="text-muted mt-3 border-t border-line pt-3 text-sm leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
