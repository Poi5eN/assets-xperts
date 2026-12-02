export default function AdminLoading() {
  return (
    <div className="grid gap-6" role="status" aria-label="Loading admin panel">
      <div className="flex items-center justify-between gap-4">
        <div className="bg-sand h-9 w-48 animate-pulse rounded-lg" />
        <div className="bg-sand h-10 w-32 animate-pulse rounded-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="panel bg-sand h-24 animate-pulse" />
        ))}
      </div>
      <div className="panel bg-sand h-64 animate-pulse" />
    </div>
  );
}
