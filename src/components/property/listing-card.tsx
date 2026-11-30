import Image from "next/image";
import Link from "next/link";

import type { ListingCard as Card } from "@/modules/listings/public-queries";

export function ListingCard({ card, priority = false }: { card: Card; priority?: boolean }) {
  return (
    <article className="group relative">
      <div className="bg-deep relative aspect-4/5 overflow-hidden rounded-sm">
        {card.cover && (
          <Image
            src={card.cover.src}
            alt={card.cover.alt}
            fill
            loading={priority ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
          />
        )}
        <p className="bg-ink/85 absolute bottom-0 left-0 px-4 py-3 text-white">
          <span className="display block text-xl tabular-nums">{card.areaLabel}</span>
          <span className="text-lamp text-sm">{card.detail}</span>
        </p>
      </div>
      <h3 className="mt-4 text-lg font-semibold">
        {/* The stretched link makes the whole card one target with one accessible name. */}
        <Link href={`/properties/${card.slug}`} className="after:absolute after:inset-0">
          {card.name}
        </Link>
      </h3>
      <p className="text-muted text-sm">
        {card.typeName} · {card.place}
      </p>
    </article>
  );
}
