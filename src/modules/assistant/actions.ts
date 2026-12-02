"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm } from "@/modules/shared/form";

import { reindexPublicKnowledge } from "./indexer";
import * as service from "./service";

const saved = (message: string): FormState => {
  revalidatePath("/admin/assistant");
  return { status: "success", message };
};

export async function reindexKnowledgeAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    await authorize("assistant:docs");
    const res = await reindexPublicKnowledge(getDb());
    return saved(`Indexed ${res.indexed} public knowledge source(s).`);
  });
}

export async function saveFaqAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("assistant:docs");
    const parsed = parseForm(service.faqInput, data);
    if (!parsed.ok) return parsed.state;
    await service.saveFaqEntry(getDb(), actor, parsed.data);
    return saved("FAQ saved and indexed.");
  });
}

export async function saveDocumentAction(_prev: FormState, data: FormData): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("assistant:docs");
    const parsed = parseForm(service.documentInput, data);
    if (!parsed.ok) return parsed.state;
    await service.saveKnowledgeDocument(getDb(), actor, parsed.data);
    return saved("Document saved and indexed.");
  });
}

export async function saveAssistantSettingsAction(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("assistant:budget");
    const enabled = data.get("enabled") === "on";
    const budget = z.coerce
      .number()
      .int()
      .min(1000)
      .max(5_000_000)
      .parse(data.get("dailyTokenBudget"));
    const cost = z.coerce.number().min(0.1).max(500).parse(data.get("dailyCostCapUsd"));
    await service.updateAssistantSettings(getDb(), actor, enabled, budget, cost);
    return saved("Assistant settings updated.");
  });
}
