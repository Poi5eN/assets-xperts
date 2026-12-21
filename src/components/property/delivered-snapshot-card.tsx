import Image from "next/image";

import { DELIVERY_CARD_TAGLINE } from "@/modules/listings/domain";
import type { ListingCard as Card } from "@/modules/listings/public-queries";

/**
 * Non-clickable showcase card for completed work: one best interior photo,
 * tenant name, building name, location, area, and "Built to suit and leased" (no date, no detail link).
 */
export function DeliveredSnapshotCard({
  card,
  priority = false,
  compact = false,
}: {
  card: Card;
  priority?: boolean;
  compact?: boolean;
}) {
  const tenant = card.delivery?.clientName ?? card.tenantName;

  return (
    <article className="border-line bg-paper flex h-full flex-col overflow-hidden rounded-xl border shadow-xs">
      <div className="bg-stone relative aspect-[16/10] w-full shrink-0 overflow-hidden">
        {card.cover && (
          <Image
            src={card.cover.src}
            alt={card.cover.alt || `${tenant ? `${tenant} at ` : ""}${card.name}`}
            fill
            loading={priority ? "eager" : "lazy"}
            sizes={
              compact
                ? "(min-width: 640px) 22rem, 82vw"
                : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            }
            className="object-cover"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-5">
        <div>
          <p className="text-muted truncate text-xs font-medium">{card.place}</p>
          <h3 className="text-ink mt-1 line-clamp-1 text-lg font-semibold leading-snug">
            {tenant || card.name}
          </h3>
          {tenant && <p className="text-ink/80 mt-0.5 truncate text-sm font-medium">{card.name}</p>}
        </div>

        <div className="border-line flex items-center justify-between gap-3 border-t pt-3 text-xs sm:text-sm">
          <span className="text-ink font-semibold tabular-nums">{card.areaLabel}</span>
          <span className="text-teal font-medium">{DELIVERY_CARD_TAGLINE}</span>
        </div>
      </div>
    </article>
  );
}
