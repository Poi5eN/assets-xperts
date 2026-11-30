import type { Metadata } from "next";

import { SectionPage } from "@/components/property/section-page";
import { sections } from "@/lib/site";

export const metadata: Metadata = {
  title: sections.delivered.title,
  description: sections.delivered.intro,
  alternates: { canonical: sections.delivered.href },
};

export default async function Page({ searchParams }: PageProps<"/delivered">) {
  return <SectionPage section="delivered" search={await searchParams} />;
}
