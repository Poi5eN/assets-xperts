import { NextResponse } from "next/server";

import { runNewsFeedCron } from "@/modules/news/page-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (secret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const result = await runNewsFeedCron();
  return NextResponse.json({ ok: true, ...result });
}
