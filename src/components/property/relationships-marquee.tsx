import Image from "next/image";

export interface RelationshipItem {
  id: string;
  name: string;
  logoUrl: string | null;
}

const LOGO_CLASS_BY_ID: Record<string, string> = {
  "rel-india-accelerator": "max-h-12 max-w-[165px] sm:max-h-14 sm:max-w-[180px]",
  "rel-barbeque-nation": "max-h-14 max-w-[150px] sm:max-h-16 sm:max-w-[165px]",
  "rel-biryani-blues": "max-h-12 max-w-[160px] sm:max-h-14 sm:max-w-[175px]",
  "rel-ontic": "max-h-12 max-w-[155px] sm:max-h-14 sm:max-w-[170px]",
  "rel-brad": "max-h-12 max-w-[190px] scale-110 sm:max-h-14 sm:max-w-[210px]",
  "rel-incuspaze": "max-h-10 max-w-[165px] sm:max-h-11 sm:max-w-[180px]",
  "rel-altf": "h-20 max-w-[160px] scale-125 rounded-md sm:h-22 sm:max-w-[175px]",
  "rel-lawyered": "h-20 max-w-[160px] scale-125 rounded-md sm:h-22 sm:max-w-[175px]",
  "rel-innov8": "h-14 max-w-[190px] scale-150 sm:h-16 sm:max-w-[210px]",
  "rel-vatika": "max-h-11 max-w-[155px] sm:max-h-12 sm:max-w-[170px]",
};

function LogoMark({ item }: { item: RelationshipItem }) {
  const sizeClass =
    LOGO_CLASS_BY_ID[item.id] ?? "max-h-12 max-w-[165px] sm:max-h-14 sm:max-w-[180px]";
  return (
    <div
      title={item.name}
      className="flex h-24 w-48 shrink-0 items-center justify-center px-3 sm:h-28 sm:w-56"
    >
      {item.logoUrl ? (
        <Image
          src={item.logoUrl}
          alt={item.name}
          width={200}
          height={72}
          className={`w-auto object-contain ${sizeClass}`}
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
