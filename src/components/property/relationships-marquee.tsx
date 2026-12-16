import Image from "next/image";

export interface RelationshipItem {
  id: string;
  name: string;
  logoUrl: string | null;
}

function LogoMark({ item }: { item: RelationshipItem }) {
  return (
    <div
      title={item.name}
      className="flex h-20 w-48 shrink-0 items-center justify-center px-3 sm:h-24 sm:w-56"
    >
      {item.logoUrl ? (
        <Image
          src={item.logoUrl}
          alt={item.name}
          width={200}
          height={72}
          className="max-h-14 w-auto max-w-[180px] object-contain sm:max-h-16 sm:max-w-[200px]"
        />
      ) : (
        <span className="display text-ink text-lg font-bold tracking-tight whitespace-nowrap">
          {item.name}
        </span>
      )}
    </div>
  );
}

export function RelationshipsMarquee({ items }: { items: RelationshipItem[] }) {
  if (items.length === 0) return null;

  return (
    <div
      className="marquee-wrap relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
      aria-label="Organisations we have worked with"
    >
      <div className="marquee-track items-center gap-8 py-2">
        {items.map((item) => (
          <LogoMark key={`a-${item.id}`} item={item} />
        ))}
        {items.map((item) => (
          <LogoMark key={`b-${item.id}`} item={item} />
        ))}
      </div>
    </div>
  );
}
