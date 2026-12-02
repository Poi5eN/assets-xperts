import { notFound } from "next/navigation";

import { PropertyForm } from "@/components/admin/property-form";
import {
  AgreementPanel,
  DeliveriesPanel,
  OfferingsPanel,
  PhotosPanel,
  PublishPanel,
} from "@/components/admin/property-panels";
import { propertyEditor } from "@/modules/admin/page-data";
import { requireActor } from "@/modules/auth/current";
import { can } from "@/modules/auth/policy";

export default async function EditProperty({ params }: PageProps<"/admin/properties/[id]">) {
  const actor = await requireActor("listing:write");
  const data = await propertyEditor(actor, (await params).id);
  if (!data) notFound();
  const { property } = data;
  const canDelete = can(actor, "listing:delete");

  return (
    <>
      <h1 className="display text-3xl">{property.name}</h1>
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-5">
          <section className="panel" aria-labelledby="details">
            <h2 id="details" className="mb-4 text-lg font-semibold">
              Details
            </h2>
            <PropertyForm property={property} options={data.options} />
          </section>
          <PhotosPanel propertyId={property.id} media={data.media} />
          <OfferingsPanel propertyId={property.id} offerings={data.offerings} today={data.today} />
          <DeliveriesPanel
            propertyId={property.id}
            deliveries={data.deliveries}
            today={data.today}
            canRemove={canDelete}
            media={data.media}
          />
          {can(actor, "agreement:manage") && (
            <AgreementPanel propertyId={property.id} agreement={data.agreement} />
          )}
        </div>
        <div className="order-first lg:sticky lg:top-5 lg:order-none lg:self-start">
          <PublishPanel
            propertyId={property.id}
            status={property.publishStatus}
            slug={property.slug}
            readiness={data.readiness}
            canDelete={canDelete}
          />
        </div>
      </div>
    </>
  );
}
