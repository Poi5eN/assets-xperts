import "server-only";

import { getDb } from "@/db/client";
import { getAgreement, listExpiringAgreements } from "@/modules/agreements/service";
import { type Actor, can } from "@/modules/auth/policy";
import { listEnquiries } from "@/modules/enquiries/service";
import * as queries from "@/modules/listings/admin-queries";
import { publishReadiness } from "@/modules/listings/domain";
import { activeAttributeDefinitions, readinessInput } from "@/modules/listings/service";
import { todayIso } from "@/modules/shared/format";
import { listTaxonomy } from "@/modules/taxonomy/service";
import { listUsers } from "@/modules/users/service";

/* Read side of the admin. Pages pass the signed-in actor; permission is checked below. */

export async function dashboardData(actor: Actor) {
  const db = getDb();
  const soon = todayIso(new Date(Date.now() + 60 * 24 * 3600 * 1000));
  const [summary, expiring] = await Promise.all([
    queries.dashboardSummary(db),
    can(actor, "agreement:manage") ? listExpiringAgreements(db, actor, soon) : [],
  ]);
  return { summary, expiring, today: todayIso() };
}

export const propertyList = (filters: Parameters<typeof queries.listAdminProperties>[1]) =>
  queries.listAdminProperties(getDb(), filters);

export async function propertyFormOptions() {
  const db = getDb();
  const [taxonomy, attributes] = await Promise.all([
    listTaxonomy(db),
    activeAttributeDefinitions(db),
  ]);
  const cityNames = new Map(taxonomy.places.map((p) => [p.id, p.name]));
  return {
    types: taxonomy.types.map((t) => [t.id, t.name] as [string, string]),
    locations: taxonomy.places
      .map((p) => {
        const city = p.parentId ? cityNames.get(p.parentId) : undefined;
        return [p.id, city ? `${city}: ${p.name}` : p.name] as [string, string];
      })
      .sort((a, b) => a[1].localeCompare(b[1])),
    attributes,
  };
}

export async function propertyEditor(actor: Actor, id: string) {
  const db = getDb();
  const record = await queries.getAdminProperty(db, id);
  if (!record) return null;
  const [options, readiness, agreement] = await Promise.all([
    propertyFormOptions(),
    readinessInput(db, id),
    can(actor, "agreement:manage") ? getAgreement(db, actor, id) : null,
  ]);
  return {
    ...record,
    options,
    readiness: publishReadiness(readiness),
    agreement,
    today: todayIso(),
  };
}

export const enquiryList = (actor: Actor, filters: { status?: string; page?: number }) =>
  listEnquiries(getDb(), actor, filters);

export const taxonomyData = () => listTaxonomy(getDb());

export const userList = (actor: Actor) => listUsers(getDb(), actor);
