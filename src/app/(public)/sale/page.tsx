import type { Metadata } from "next";

import { SectionPage } from "@/components/property/section-page";
import { sections } from "@/lib/site";

export const metadata: Metadata = {
  title: sections.sale.title,
  description: sections.sale.intro,
  alternates: { canonical: sections.sale.href },
};

export default async function Page({ searchParams }: PageProps<"/sale">) {
  return <SectionPage section="sale" search={await searchParams} />;
}
