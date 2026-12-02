import Link from "next/link";
import { connection } from "next/server";

import { unsubscribeSubscription } from "@/modules/news/page-data";

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  await connection();
  const { token = "" } = await searchParams;
  const ok = await unsubscribeSubscription(token);

  return (
    <main id="main" className="shell py-16">
      <div className="panel bg-sand max-w-lg">
        <h1 className="display text-3xl">{ok ? "You are unsubscribed" : "Link not recognised"}</h1>
        <p className="text-muted mt-3 text-sm">
          {ok
            ? "You will no longer receive commercial real estate updates from Assets Xperts."
            : "We could not find an active subscription for that link."}
        </p>
        <Link href="/" className="btn btn-quiet mt-6">
          Return home
        </Link>
      </div>
    </main>
  );
}
