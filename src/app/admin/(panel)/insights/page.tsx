import { InsightsAdminPanel } from "@/components/admin/insights-panel";
import { requireActor } from "@/modules/auth/current";
import { adminInsightsData } from "@/modules/news/page-data";

export default async function AdminInsightsPage() {
  const actor = await requireActor("news:manage");
  const { sources, items } = await adminInsightsData(actor);

  return (
    <>
      <h1 className="display text-3xl">Insights curation</h1>
      <p className="text-muted mt-1 text-sm">
        Automate collection from approved RSS feeds, then review and publish briefs in one tap.
      </p>
      <InsightsAdminPanel sources={sources} items={items} />
    </>
  );
}
