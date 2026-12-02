import Link from "next/link";
import { connection } from "next/server";

import { verifySubscription } from "@/modules/news/page-data";

export default async function VerifySubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  await connection();
  const { token = "" } = await searchParams;
  const ok = await verifySubscription(token);

  return (
    <main id="main" className="shell py-16">
      <div className="panel bg-sand max-w-lg">
        <h1 className="display text-3xl">{ok ? "Subscription confirmed" : "Link not valid"}</h1>
        <p className="text-muted mt-3 text-sm">
          {ok
            ? "You are confirmed for the daily Assets Xperts commercial real estate brief."
            : "This confirmation link has expired or already been used."}
        </p>
        <Link href="/insights" className="btn btn-primary mt-6">
          Back to Insights
        </Link>
      </div>
    </main>
  );
}
