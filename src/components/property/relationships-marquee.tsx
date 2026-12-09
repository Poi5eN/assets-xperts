import Image from "next/image";

export interface RelationshipItem {
  id: string;
  name: string;
  logoUrl: string | null;
}

function LogoMark({ item }: { item: RelationshipItem }) {
  return (
    <div className="flex h-16 w-44 shrink-0 items-center justify-center px-4">
      {item.logoUrl ? (
        <Image
          src={item.logoUrl}
          alt={item.name}
          width={150}
          height={48}
          className="max-h-11 w-auto max-w-[140px] object-contain opacity-90 transition-opacity duration-200 hover:opacity-100"
        />
      ) : (
        <span className="display text-ink/80 text-base font-bold tracking-tight whitespace-nowrap">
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
      className="marquee-wrap relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      aria-label="Organisations we have worked with"
    >
      <div className="marquee-track items-center gap-6 py-2">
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
