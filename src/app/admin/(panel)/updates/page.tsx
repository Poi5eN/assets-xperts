import { UpdatesPanel } from "@/components/admin/updates-panel";
import { requireActor } from "@/modules/auth/current";
import { adminUpdatesData } from "@/modules/notifications/page-data";

export default async function AdminUpdatesPage() {
  const actor = await requireActor("broadcast:send");
  const data = await adminUpdatesData(actor);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Updates &amp; Broadcasts</h1>
        <p className="text-muted mt-1 text-sm">
          Manage WhatsApp, SMS, and email opt-in subscribers and send approved mandate briefs.
        </p>
      </div>
      <UpdatesPanel data={data} />
    </div>
  );
}
