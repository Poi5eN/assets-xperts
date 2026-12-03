import Image from "next/image";
import Link from "next/link";

import { ArrowRightIcon } from "@/components/ui/icons";
import { propertyCopy } from "@/content/pages";
import type { Section } from "@/modules/listings/domain";
import type { ListingCard as Card } from "@/modules/listings/public-queries";

export function ListingCard({
  card,
  section,
  priority = false,
}: {
  card: Card;
  section?: Section;
  priority?: boolean;
}) {
  const badge =
    section === "delivered" && card.delivery
      ? card.delivery.outcomeLabel
      : section === "sale" && card.preLeased
        ? propertyCopy.preLeasedBadge
        : section === "lease"
          ? "For lease"
          : null;

  const badgeTone =
    section === "lease"
      ? "bg-teal text-white"
      : section === "sale"
        ? "bg-stone text-ink"
        : "bg-ink text-white";

  const previewText =
    section === "sale"
      ? (card.publicTenantSummary ?? card.summary)
      : (card.summary ?? card.publicTenantSummary);

  return (
    <article className="group border-line bg-paper hover:border-ink/40 relative flex h-full flex-col overflow-hidden rounded-lg border transition-[border-color,background-color] duration-200">
      <div className="bg-sand border-line relative aspect-[16/10] w-full shrink-0 overflow-hidden border-b">
        {card.cover && (
          <Image
            src={card.cover.src}
            alt={card.cover.alt}
            fill
            loading={priority ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        )}
        {badge && (
          <span
            className={`absolute top-3 left-3 rounded-md px-2.5 py-1 text-xs font-semibold ${badgeTone}`}
          >
            {badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-5">
        <div>
          <p className="text-muted truncate text-xs font-medium">
            {card.typeName}, {card.place}
          </p>
          <h3 className="mt-1.5 line-clamp-1 text-lg font-semibold leading-snug">
            <Link
              href={`/properties/${card.slug}`}
              className="group-hover:text-teal transition-colors after:absolute after:inset-0"
            >
              {card.name}
            </Link>
          </h3>
          <p className="text-muted mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm leading-5">
            {previewText || "Direct commercial asset managed by Assets Xperts."}
          </p>
        </div>

        <div className="border-line flex items-center justify-between gap-3 border-t pt-3.5">
          <div className="min-w-0">
            <p className="text-ink truncate text-sm font-semibold tabular-nums">{card.areaLabel}</p>
            <p className="text-muted truncate text-xs tabular-nums">{card.detail}</p>
          </div>
          <span className="text-teal pointer-events-none inline-flex shrink-0 items-center gap-1 text-sm font-semibold">
            <span>View</span>
            <ArrowRightIcon className="size-3.5 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
