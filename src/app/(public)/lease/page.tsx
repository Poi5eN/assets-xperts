import type { Metadata } from "next";

import { SectionPage } from "@/components/property/section-page";
import { sections } from "@/lib/site";

export const metadata: Metadata = {
  title: sections.lease.title,
  description: sections.lease.intro,
  alternates: { canonical: sections.lease.href },
};

export default async function Page({ searchParams }: PageProps<"/lease">) {
  return <SectionPage section="lease" search={await searchParams} />;
}
