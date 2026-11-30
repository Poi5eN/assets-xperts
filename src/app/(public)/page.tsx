import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

import { ListingCard } from "@/components/property/listing-card";
import { SiteHeader } from "@/components/site/header";
import { sections, site } from "@/lib/site";
import { homeData } from "@/modules/listings/page-data";

const audiences = [
  {
    title: "Brokers and consultants",
    body: "Deal directly with the party that owns or controls the asset. Area and availability are on every listing.",
  },
  {
    title: "Investors and buyers",
    body: "See what is on sale now, and the buildings we have already taken to completion.",
  },
  {
    title: "Building owners",
    body: "We take on commercial assets under an agreement, make them market ready and represent them.",
  },
];

export default async function HomePage() {
  await connection();
  const overview = await homeData();
  const available = overview.find((s) => s.section === "lease")!;

  return (
    <>
      <SiteHeader overlay />
      <main id="main">
        {/* Three doors: the whole first screen is the navigation. */}
        <section className="bg-ink relative flex min-h-dvh flex-col text-white">
          <div className="from-ink/90 via-ink/60 pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-1/2 bg-linear-to-b md:block to-transparent" />
          <div className="shell rise pointer-events-none absolute inset-x-0 top-32 z-10 md:top-32">
            <h1 className="display max-w-4xl text-4xl drop-shadow-lg sm:text-6xl lg:text-7xl">
              Commercial buildings, made to work.
            </h1>
            <p className="mt-4 max-w-lg text-base text-white/90 drop-shadow sm:text-lg">
              Space and assets in {site.region} that we own or manage ourselves.
            </p>
          </div>
          <ul className="flex flex-1 flex-col pt-80 md:flex-row md:pt-0">
            {overview.map(({ section, total, items }) => {
              const cover = items.find((item) => item.cover)?.cover;
              return (
                <li
                  key={section}
                  className="group border-ink relative min-h-56 flex-1 overflow-hidden border-t transition-[flex-grow] duration-700 ease-out not-first:md:border-l md:border-t-0 md:focus-within:grow-[1.7] md:hover:grow-[1.7]"
                >
                  {cover ? (
                    <Image
                      src={cover.src}
                      alt=""
                      fill
                      loading="eager"
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-1000 motion-safe:group-hover:scale-105"
                    />
                  ) : (
                    <div className="bg-deep absolute inset-0" />
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-black/55" />
                  <Link
                    href={sections[section].href}
                    className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8"
                  >
                    <span className="text-lamp display text-5xl tabular-nums sm:text-6xl">
                      {total}
                    </span>
                    <span className="display mt-2 text-2xl sm:text-3xl">
                      {sections[section].label}
                    </span>
                    <span className="mt-2 max-w-sm text-sm text-white/80">
                      {sections[section].intro}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {available.items.length > 0 && (
          <section className="shell py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="display text-3xl sm:text-4xl">Open for lease now</h2>
              <Link href="/lease" className="text-teal font-semibold underline underline-offset-4">
                See all {available.total}
              </Link>
            </div>
            <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {available.items.map((card) => (
                <li key={card.id}>
                  <ListingCard card={card} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="bg-mist py-20">
          <div className="shell">
            <h2 className="display max-w-2xl text-3xl sm:text-4xl">
              One accountable party between the owner and the market.
            </h2>
            <ul className="mt-10 grid gap-8 md:grid-cols-3">
              {audiences.map((item) => (
                <li key={item.title} className="border-teal border-t-4 pt-5">
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="text-muted mt-2">{item.body}</p>
                </li>
              ))}
            </ul>
            <Link href="/contact" className="btn btn-dark mt-10">
              Tell us your requirement
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
