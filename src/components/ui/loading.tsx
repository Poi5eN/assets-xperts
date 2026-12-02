export function ListingsGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <section className="shell py-14 lg:py-20" role="status" aria-label="Loading properties">
      <div className="bg-sand h-8 w-56 animate-pulse rounded-lg" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="border-line bg-sand flex flex-col overflow-hidden rounded-2xl border"
          >
            <div className="bg-stone/60 aspect-[16/10] w-full animate-pulse" />
            <div className="flex flex-col gap-3 p-5">
              <div className="bg-stone/70 h-3 w-36 animate-pulse rounded" />
              <div className="bg-stone/80 h-5 w-48 animate-pulse rounded" />
              <div className="border-line mt-2 flex items-center justify-between border-t pt-3">
                <div className="bg-stone/70 h-4 w-24 animate-pulse rounded" />
                <div className="bg-stone/70 h-8 w-16 animate-pulse rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DeliveredStripSkeleton() {
  return (
    <section
      className="bg-sand border-line border-y py-14 lg:py-24"
      role="status"
      aria-label="Loading delivered properties"
    >
      <div className="shell">
        <div className="bg-stone/70 h-9 w-64 animate-pulse rounded-lg" />
        <div className="mt-8 flex gap-6 overflow-hidden">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="border-line bg-paper w-[82vw] shrink-0 overflow-hidden rounded-2xl border sm:w-[22rem]"
            >
              <div className="bg-stone/60 aspect-[16/10] w-full animate-pulse" />
              <div className="flex flex-col gap-2.5 p-5">
                <div className="bg-stone/70 h-3 w-32 animate-pulse rounded" />
                <div className="bg-stone/80 h-5 w-44 animate-pulse rounded" />
                <div className="bg-stone/60 h-3 w-28 animate-pulse rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function InsightsGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <section className="shell py-14 lg:py-20" role="status" aria-label="Loading market insights">
      <div className="bg-sand h-8 w-60 animate-pulse rounded-lg" />
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="border-line bg-paper flex flex-col gap-3 rounded-2xl border p-6"
          >
            <div className="flex justify-between">
              <div className="bg-sand h-3 w-24 animate-pulse rounded" />
              <div className="bg-sand h-3 w-14 animate-pulse rounded" />
            </div>
            <div className="bg-sand h-5 w-full animate-pulse rounded" />
            <div className="bg-sand h-5 w-4/5 animate-pulse rounded" />
            <div className="bg-sand mt-2 h-14 w-full animate-pulse rounded" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="min-h-[65dvh]">
      <div className="bg-sand border-line border-b py-12">
        <div className="shell">
          <div className="bg-stone/70 h-10 w-64 animate-pulse rounded-lg" />
          <div className="bg-stone/50 mt-3 h-5 w-96 max-w-full animate-pulse rounded-lg" />
        </div>
      </div>
      <ListingsGridSkeleton count={3} />
    </div>
  );
}
