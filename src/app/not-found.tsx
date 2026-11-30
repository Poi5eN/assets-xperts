import Link from "next/link";

export default function NotFound() {
  return (
    <main className="bg-ink flex min-h-dvh flex-col items-center justify-center p-6 text-center text-white">
      <h1 className="display text-4xl">This page is not available</h1>
      <p className="mt-4 max-w-md text-white/75">
        The property may have been taken off the market, or the address is wrong.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/lease" className="btn btn-primary">
          See space for lease
        </Link>
        <Link href="/" className="btn btn-quiet">
          Home
        </Link>
      </div>
    </main>
  );
}
