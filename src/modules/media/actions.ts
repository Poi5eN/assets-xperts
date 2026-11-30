"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getDb } from "@/db/client";
import { authorize } from "@/modules/auth/current";
import { runAction } from "@/modules/shared/action";
import { type FormState, parseForm, requiredText } from "@/modules/shared/form";

import { MAX_UPLOAD_BYTES } from "./image";
import { addPhoto, removePhoto, setCover } from "./service";

const uuid = z.uuid();
const saved = (message: string): FormState => {
  revalidatePath("/", "layout");
  return { status: "success", message };
};

export async function uploadPhotoAction(
  propertyId: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:write");
    const parsed = parseForm(
      z.object({ alt: requiredText(160, "Description"), file: z.instanceof(File) }),
      data,
    );
    if (!parsed.ok) return parsed.state;
    const { file, alt } = parsed.data;
    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return {
        status: "error",
        fieldErrors: { file: ["Choose a photo under 10 MB."] },
        values: { alt },
      };
    }
    const content = Buffer.from(await file.arrayBuffer());
    await addPhoto(getDb(), actor, uuid.parse(propertyId), content, alt);
    return saved("Photo added.");
  });
}

export async function photoAction(
  propertyId: string,
  mediaId: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  return runAction(data, async () => {
    const actor = await authorize("listing:write");
    const intent = z.enum(["cover", "remove"]).parse(data.get("intent"));
    const run = intent === "cover" ? setCover : removePhoto;
    await run(getDb(), actor, uuid.parse(propertyId), uuid.parse(mediaId));
    return saved(intent === "cover" ? "Cover updated." : "Photo removed.");
  });
}
