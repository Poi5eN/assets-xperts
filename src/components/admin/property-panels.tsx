"use client";

import Image from "next/image";

import {
  ActionForm,
  CheckField,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/ui/form";
import { saveAgreementAction } from "@/modules/agreements/actions";
import type { AgreementInput } from "@/modules/agreements/validation";
import {
  deletePropertyAction,
  offeringStatusAction,
  publishAction,
  recordDeliveryAction,
  removeDeliveryAction,
  saveOfferingAction,
} from "@/modules/listings/actions";
import { isOpenStatus, nextStatuses, type ReadinessItem } from "@/modules/listings/domain";
import type { OfferingInput } from "@/modules/listings/validation";
import { photoAction, uploadPhotoAction } from "@/modules/media/actions";
import { formatMonth, formatPrice, formatSqft, titleCase } from "@/modules/shared/format";

type Offering = OfferingInput & {
  id: string;
  status: "available" | "under_offer" | "closed" | "withdrawn";
};

export function PublishPanel({
  propertyId,
  status,
  slug,
  readiness,
  canDelete,
}: {
  propertyId: string;
  status: "draft" | "published" | "archived";
  slug: string;
  readiness: ReadinessItem[];
  canDelete: boolean;
}) {
  const ready = readiness.every((item) => item.done);
  return (
    <section className="panel" aria-labelledby="publish">
      <h2 id="publish" className="text-lg font-semibold">
        {titleCase(status)}
      </h2>
      <ul className="mt-3 space-y-1.5 text-sm">
        {readiness.map((item) => (
          <li key={item.key} className="flex gap-2">
            <span aria-hidden className={item.done ? "text-teal" : "text-danger"}>
              {item.done ? "✓" : "✕"}
            </span>
            <span>
              <span className="sr-only">{item.done ? "Done: " : "Missing: "}</span>
              {item.label}
            </span>
          </li>
        ))}
      </ul>
      <ActionForm
        action={publishAction.bind(null, propertyId)}
        className="mt-4 flex flex-wrap gap-2"
      >
        {status !== "published" && ready && (
          <SubmitButton name="status" value="published">
            Publish
          </SubmitButton>
        )}
        {status === "published" && (
          <SubmitButton name="status" value="draft" className="btn btn-quiet">
            Unpublish
          </SubmitButton>
        )}
        {status !== "archived" ? (
          <SubmitButton name="status" value="archived" className="btn btn-quiet">
            Archive
          </SubmitButton>
        ) : (
          <SubmitButton name="status" value="draft" className="btn btn-quiet">
            Restore as draft
          </SubmitButton>
        )}
      </ActionForm>
      {status === "published" && (
        <a href={`/properties/${slug}`} className="text-teal mt-3 inline-block text-sm underline">
          View public page
        </a>
      )}
      {canDelete && status === "draft" && (
        <ActionForm
          action={deletePropertyAction.bind(null, propertyId)}
          confirm="Permanently delete this draft and its photos?"
          className="mt-4"
        >
          <SubmitButton className="text-danger cursor-pointer text-sm underline">
            Delete draft permanently
          </SubmitButton>
        </ActionForm>
      )}
    </section>
  );
}

function OfferingFields({ offering }: { offering?: Offering }) {
  return (
    <>
      <SelectField
        label="Type"
        name="kind"
        options={[
          ["lease", "Lease"],
          ["sale", "Sale"],
        ]}
        defaultValue={offering?.kind ?? "lease"}
      />
      <TextField
        label="Unit"
        name="unitLabel"
        hint="For example 3rd floor"
        required
        defaultValue={offering?.unitLabel}
      />
      <TextField
        label="Area (sq ft)"
        name="areaSqft"
        type="number"
        required
        defaultValue={offering?.areaSqft}
      />
      <TextField
        label="Floor label"
        name="floorLabel"
        hint="e.g. 3rd floor or Whole building"
        defaultValue={offering?.floorLabel}
      />
      <TextField
        label="Super area (sq ft)"
        name="superAreaSqft"
        type="number"
        defaultValue={offering?.superAreaSqft}
      />
      <TextField
        label="Carpet area (sq ft)"
        name="carpetAreaSqft"
        type="number"
        defaultValue={offering?.carpetAreaSqft}
      />
      <TextField
        label="Covered area (sq ft)"
        name="coveredAreaSqft"
        type="number"
        defaultValue={offering?.coveredAreaSqft}
      />
      <TextField
        label="Available from"
        name="availableFrom"
        type="date"
        hint="Blank means ready now"
        defaultValue={offering?.availableFrom}
      />
      <TextField
        label="Price (₹)"
        name="priceAmount"
        type="number"
        defaultValue={offering?.priceAmount}
      />
      <SelectField
        label="Price basis"
        name="priceBasis"
        placeholder="No price"
        defaultValue={offering?.priceBasis}
        options={[
          ["per_sqft_month", "Lease: per sq ft a month"],
          ["per_month", "Lease: per month"],
          ["per_sqft", "Sale: per sq ft"],
          ["total", "Sale: total"],
        ]}
      />
      <CheckField
        label="Show this price publicly"
        name="priceVisible"
        defaultChecked={offering?.priceVisible}
        className="col-span-full"
      />
    </>
  );
}

function DeliveryFields({
  outcome,
  areaSqft,
  today,
  mediaOptions = [],
}: {
  outcome?: "leased" | "sold";
  areaSqft?: number;
  today: string;
  mediaOptions?: [string, string][];
}) {
  return (
    <>
      {outcome ? (
        <input type="hidden" name="outcome" value={outcome} />
      ) : (
        <SelectField
          label="Outcome"
          name="outcome"
          options={[
            ["leased", "Leased"],
            ["sold", "Sold"],
            ["asset_managed", "Asset managed"],
            ["interiors", "Interiors delivered"],
          ]}
          defaultValue="leased"
        />
      )}
      <TextField
        label="Completed on"
        name="completedOn"
        type="date"
        required
        defaultValue={today}
      />
      <TextField
        label="Area (sq ft)"
        name="areaSqft"
        type="number"
        required
        defaultValue={areaSqft}
      />
      <TextField label="Floor or unit" name="floorLabel" hint="e.g. Whole building or 3rd floor" />
      <TextField label="Client / Tenant name" name="clientName" hint="Occupier or client" />
      <CheckField
        label="Client agreed to show name publicly"
        name="clientNamePublic"
        className="col-span-full"
      />
      <TextField label="Builder name (optional)" name="builderName" />
      <CheckField
        label="Show builder name publicly"
        name="builderNamePublic"
        className="col-span-full"
      />
      <TextField label="Owner name (optional)" name="ownerName" />
      <CheckField
        label="Show owner name publicly"
        name="ownerNamePublic"
        className="col-span-full"
      />
      <TextField
        label="Story line (optional)"
        name="storyLine"
        hint="Auto-generated from outcome and client if blank"
        className="col-span-full"
      />
      <TextField label="Public note" name="headline" hint="Do not include confidential terms" />
      {mediaOptions.length > 0 && (
        <SelectField
          label="Delivery photo (optional)"
          name="mediaId"
          placeholder="Use building cover"
          options={mediaOptions}
          className="col-span-full"
        />
      )}
      <CheckField
        label="Show in Delivered"
        name="isPublic"
        defaultChecked
        className="col-span-full"
      />
    </>
  );
}

export function OfferingsPanel({
  propertyId,
  offerings,
  today,
}: {
  propertyId: string;
  offerings: Offering[];
  today: string;
}) {
  return (
    <section className="panel" aria-labelledby="offerings">
      <h2 id="offerings" className="text-lg font-semibold">
        Lease and sale offerings
      </h2>
      {offerings.length === 0 && <p className="text-muted mt-2 text-sm">Nothing on offer yet.</p>}
      <ul>
        {offerings.map((offering) => (
          <li key={offering.id} className="border-line mt-4 border-t pt-4">
            <p className="font-semibold">
              {offering.unitLabel} · {titleCase(offering.kind)} · {formatSqft(offering.areaSqft)}
            </p>
            <p className="text-muted text-sm">
              {titleCase(offering.status)} ·{" "}
              {formatPrice(offering.priceAmount, offering.priceBasis)}
              {offering.priceAmount !== null && !offering.priceVisible
                ? " (hidden from public)"
                : ""}
            </p>
            {nextStatuses(offering.status).length > 0 && (
              <ActionForm
                action={offeringStatusAction.bind(null, propertyId, offering.id)}
                className="mt-2 flex flex-wrap items-center gap-2"
              >
                {nextStatuses(offering.status).map((status) => (
                  <SubmitButton
                    key={status}
                    name="status"
                    value={status}
                    className="btn btn-quiet py-1.5"
                  >
                    Mark {titleCase(status).toLowerCase()}
                  </SubmitButton>
                ))}
              </ActionForm>
            )}
            {offering.status !== "closed" && (
              <details className="mt-3">
                <summary className="text-teal cursor-pointer text-sm font-medium">Edit</summary>
                <ActionForm
                  action={saveOfferingAction.bind(null, propertyId, offering.id)}
                  className="mt-3 grid gap-3 sm:grid-cols-2"
                >
                  <OfferingFields offering={offering} />
                  <div>
                    <SubmitButton>Save offering</SubmitButton>
                  </div>
                </ActionForm>
              </details>
            )}
            {isOpenStatus(offering.status) && (
              <details className="mt-2">
                <summary className="text-teal cursor-pointer text-sm font-medium">
                  Mark {offering.kind === "sale" ? "sold" : "leased"} and move to Delivered
                </summary>
                <ActionForm
                  action={recordDeliveryAction.bind(null, propertyId, offering.id)}
                  className="mt-3 grid gap-3 sm:grid-cols-2"
                >
                  <DeliveryFields
                    outcome={offering.kind === "sale" ? "sold" : "leased"}
                    areaSqft={offering.areaSqft}
                    today={today}
                  />
                  <div>
                    <SubmitButton>Confirm completion</SubmitButton>
                  </div>
                </ActionForm>
              </details>
            )}
          </li>
        ))}
      </ul>
      <details className="border-line mt-5 border-t pt-4">
        <summary className="text-teal cursor-pointer font-medium">Add an offering</summary>
        <ActionForm
          action={saveOfferingAction.bind(null, propertyId, null)}
          className="mt-3 grid gap-3 sm:grid-cols-2"
        >
          <OfferingFields />
          <div>
            <SubmitButton>Add offering</SubmitButton>
          </div>
        </ActionForm>
      </details>
    </section>
  );
}

export function DeliveriesPanel({
  propertyId,
  deliveries,
  today,
  canRemove,
  media = [],
}: {
  propertyId: string;
  deliveries: {
    id: string;
    outcome: "leased" | "sold" | "asset_managed" | "interiors";
    completedOn: string;
    areaSqft: number;
    isPublic: boolean;
  }[];
  today: string;
  canRemove: boolean;
  media?: { id: string; alt: string; isCover: boolean }[];
}) {
  const mediaOptions: [string, string][] = media.map((m, index) => [
    m.id,
    `${m.isCover ? "Cover" : `Photo ${index + 1}`}: ${m.alt.slice(0, 48)}`,
  ]);
  return (
    <section className="panel" aria-labelledby="deliveries">
      <h2 id="deliveries" className="text-lg font-semibold">
        Delivered
      </h2>
      {deliveries.length === 0 && (
        <p className="text-muted mt-2 text-sm">No completed deals recorded.</p>
      )}
      <ul>
        {deliveries.map((delivery) => (
          <li
            key={delivery.id}
            className="border-line mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm"
          >
            <span>
              {titleCase(delivery.outcome)} · {formatSqft(delivery.areaSqft)} ·{" "}
              {formatMonth(delivery.completedOn)}
              {delivery.isPublic ? "" : " · hidden"}
            </span>
            {canRemove && (
              <ActionForm
                action={removeDeliveryAction.bind(null, propertyId, delivery.id)}
                confirm="Remove this record and reopen its offering?"
              >
                <SubmitButton className="text-danger cursor-pointer underline">Remove</SubmitButton>
              </ActionForm>
            )}
          </li>
        ))}
      </ul>
      <details className="border-line mt-4 border-t pt-4">
        <summary className="text-teal cursor-pointer font-medium">Add past work</summary>
        <ActionForm
          action={recordDeliveryAction.bind(null, propertyId, null)}
          className="mt-3 grid gap-3 sm:grid-cols-2"
        >
          <DeliveryFields today={today} mediaOptions={mediaOptions} />
          <div>
            <SubmitButton>Add record</SubmitButton>
          </div>
        </ActionForm>
      </details>
    </section>
  );
}

export function PhotosPanel({
  propertyId,
  media,
}: {
  propertyId: string;
  media: { id: string; src: string; alt: string; isCover: boolean }[];
}) {
  return (
    <section className="panel" aria-labelledby="photos">
      <h2 id="photos" className="text-lg font-semibold">
        Photos
      </h2>
      {media.length === 0 && (
        <p className="text-muted mt-2 text-sm">
          No photos yet. The first upload becomes the cover.
        </p>
      )}
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {media.map((item) => (
          <li key={item.id}>
            <div className="bg-sand relative aspect-4/3 overflow-hidden rounded-lg">
              {/* Unoptimised: the optimiser cannot send the session cookie for draft photos. */}
              <Image
                src={item.src}
                alt={item.alt}
                fill
                unoptimized
                sizes="240px"
                className="object-cover"
              />
            </div>
            <p className="mt-1 text-xs">
              {item.isCover ? "Cover. " : ""}
              {item.alt}
            </p>
            <ActionForm
              action={photoAction.bind(null, propertyId, item.id)}
              confirm={undefined}
              className="mt-1 flex gap-3 text-xs"
            >
              {!item.isCover && (
                <SubmitButton
                  name="intent"
                  value="cover"
                  className="text-teal cursor-pointer underline"
                >
                  Make cover
                </SubmitButton>
              )}
              <SubmitButton
                name="intent"
                value="remove"
                className="text-danger cursor-pointer underline"
              >
                Remove
              </SubmitButton>
            </ActionForm>
          </li>
        ))}
      </ul>
      <ActionForm
        action={uploadPhotoAction.bind(null, propertyId)}
        className="border-line mt-5 grid gap-3 border-t pt-4 sm:grid-cols-2"
      >
        <TextField
          label="Photo"
          name="file"
          type="file"
          required
          hint="JPEG, PNG or WebP, at least 1200px wide, under 10 MB"
        />
        <TextField
          label="Describe the photo"
          name="alt"
          required
          hint="Read aloud to visitors who cannot see it"
        />
        <div>
          <SubmitButton>Upload</SubmitButton>
        </div>
      </ActionForm>
    </section>
  );
}

export function AgreementPanel({
  propertyId,
  agreement,
}: {
  propertyId: string;
  agreement: AgreementInput | null;
}) {
  return (
    <section className="panel border-teal border-2" aria-labelledby="agreement">
      <h2 id="agreement" className="text-lg font-semibold">
        Ownership basis and owner terms
      </h2>
      <p className="text-muted mt-1 text-sm">
        Confidential. Visible to admins only and never shown on the website.
      </p>
      <ActionForm
        action={saveAgreementAction.bind(null, propertyId)}
        className="mt-4 grid gap-3 sm:grid-cols-2"
      >
        <SelectField
          label="Basis"
          name="basis"
          required
          placeholder="Choose"
          options={[
            ["owned", "Owned by us"],
            ["mou", "Controlled under MOU"],
          ]}
          defaultValue={agreement?.basis}
        />
        <TextField label="Owner name" name="ownerName" defaultValue={agreement?.ownerName} />
        <TextField
          label="Owner contact"
          name="ownerContact"
          defaultValue={agreement?.ownerContact}
        />
        <TextField
          label="Agreed owner amount (₹)"
          name="agreedOwnerAmount"
          type="number"
          defaultValue={agreement?.agreedOwnerAmount}
        />
        <TextField
          label="MOU signed on"
          name="signedOn"
          type="date"
          defaultValue={agreement?.signedOn}
        />
        <TextField
          label="MOU expires on"
          name="expiresOn"
          type="date"
          hint="Open offerings are hidden after this date"
          defaultValue={agreement?.expiresOn}
        />
        <TextArea
          label="Notes"
          name="notes"
          rows={2}
          defaultValue={agreement?.notes}
          className="col-span-full"
        />
        <div>
          <SubmitButton>Save owner terms</SubmitButton>
        </div>
      </ActionForm>
    </section>
  );
}
