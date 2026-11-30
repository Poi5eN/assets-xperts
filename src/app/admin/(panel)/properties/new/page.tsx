import { PropertyForm } from "@/components/admin/property-form";
import { propertyFormOptions } from "@/modules/admin/page-data";
import { requireActor } from "@/modules/auth/current";

export default async function NewProperty() {
  await requireActor("listing:write");
  return (
    <>
      <h1 className="display text-3xl">Add property</h1>
      <p className="text-muted mt-2">
        Saved as a draft. Add photos, offerings and the ownership basis next.
      </p>
      <div className="panel mt-5">
        <PropertyForm options={await propertyFormOptions()} />
      </div>
    </>
  );
}
