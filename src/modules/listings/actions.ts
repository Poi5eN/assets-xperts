"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { removeFiles } from "@/modules/media/storage";
import { runAction } from "@/modules/shared/action";
import { type FormState, formValues, parseForm } from "@/modules/shared/form";

import * as service from "./service";
import {
  deliveryInput,
  offeringInput,
  parseAttributes,
  parseSaleDealSummary,
  propertyInput,
} from "./validation";

const uuid = z.uuid();
const saved = (message: string): FormState => {
  revalidatePath("/", "layout");
  return { status: "success", message };
};

/* Ids are bound on the server but still arrive from the client, so they are re-validated. */

export async function savePropertyAction(
  propertyId: string | null,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:write");
    const db = getDb();
    const parsed = parseForm(propertyInput, data);
    const existing = propertyId
      ? await db.query.properties.findFirst({
          where: (t, { eq }) => eq(t.id, uuid.parse(propertyId)),
          columns: { attributes: true },
        })
      : undefined;
    const attributes = parseAttributes(
      await service.activeAttributeDefinitions(db),
      data,
      existing?.attributes,
    );
    const attributeErrors = Object.keys(attributes.errors).length > 0;
    if (!parsed.ok || attributeErrors) {
      return {
        status: "error",
        message: "Check the highlighted fields.",
        fieldErrors: { ...(parsed.ok ? {} : parsed.state.fieldErrors), ...attributes.errors },
        values: formValues(data),
      };
    }
    const saleDealSummary = parseSaleDealSummary(data);
    if (!propertyId) {
      const created = await service.createProperty(
        db,
        actor,
        parsed.data,
        attributes.values,
        saleDealSummary,
      );
      redirect(`/admin/properties/${created.id}`);
    }
    const version = z.coerce.number().int().parse(data.get("version"));
    await service.updateProperty(
      db,
      actor,
      propertyId,
      version,
      parsed.data,
      attributes.values,
      saleDealSummary,
    );
    return saved("Details saved.");
  });
}

export async function publishAction(
  propertyId: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:publish");
    const status = z.enum(["draft", "published", "archived"]).parse(data.get("status"));
    await service.setPublishStatus(getDb(), actor, uuid.parse(propertyId), status);
    return saved(status === "published" ? "The listing is live." : "The listing is not public.");
  });
}

export async function deletePropertyAction(
  propertyId: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:delete");
    const { orphanedKeys } = await service.deleteDraftProperty(
      getDb(),
      actor,
      uuid.parse(propertyId),
    );
    await removeFiles(orphanedKeys);
    revalidatePath("/", "layout");
    redirect("/admin/properties");
  });
}

export async function saveOfferingAction(
  propertyId: string,
  offeringId: string | null,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:write");
    const parsed = parseForm(offeringInput, data);
    if (!parsed.ok) return parsed.state;
    await service.saveOffering(
      getDb(),
      actor,
      uuid.parse(propertyId),
      parsed.data,
      offeringId ? uuid.parse(offeringId) : undefined,
    );
    return saved(offeringId ? "Offering saved." : "Offering added.");
  });
}

export async function offeringStatusAction(
  propertyId: string,
  offeringId: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:write");
    const status = z.enum(["available", "under_offer", "withdrawn"]).parse(data.get("status"));
    await service.setOfferingStatus(
      getDb(),
      actor,
      uuid.parse(propertyId),
      uuid.parse(offeringId),
      status,
    );
    return saved("Status updated.");
  });
}

export async function recordDeliveryAction(
  propertyId: string,
  offeringId: string | null,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:write");
    const parsed = parseForm(deliveryInput, data);
    if (!parsed.ok) return parsed.state;
    await service.recordDelivery(
      getDb(),
      actor,
      uuid.parse(propertyId),
      parsed.data,
      offeringId ? uuid.parse(offeringId) : undefined,
    );
    return saved("Delivery recorded.");
  });
}

export async function removeDeliveryAction(
  propertyId: string,
  deliveryId: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:delete");
    await service.removeDelivery(getDb(), actor, uuid.parse(propertyId), uuid.parse(deliveryId));
    return saved("Delivery removed.");
  });
}
