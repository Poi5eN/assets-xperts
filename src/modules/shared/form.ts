import { z } from "zod";

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Echoed back so that a failed submit does not wipe what the user typed. */
  values?: Record<string, string>;
};

export const idle: FormState = { status: "idle" };

export function formValues(data: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of data.entries()) {
    if (typeof value === "string" && !key.startsWith("$") && key !== "password") {
      values[key] = value;
    }
  }
  return values;
}

export type Parsed<T> = { ok: true; data: T } | { ok: false; state: FormState };

export function parseForm<S extends z.ZodType>(schema: S, data: FormData): Parsed<z.output<S>> {
  const raw: Record<string, unknown> = {};
  for (const [key, value] of data.entries()) if (!key.startsWith("$")) raw[key] = value;
  const result = schema.safeParse(raw);
  if (result.success) return { ok: true, data: result.data };
  return {
    ok: false,
    state: {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors: z.flattenError(result.error).fieldErrors as FormState["fieldErrors"],
      values: formValues(data),
    },
  };
}

/* Reusable field schemas. HTML forms send empty strings and omit unchecked boxes. */

const blankToNull = (value: unknown) =>
  value === undefined || (typeof value === "string" && value.trim() === "") ? null : value;

export const requiredText = (max: number, label = "This field") =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `Use ${max} characters or fewer.`);

export const optionalText = (max: number) =>
  z.preprocess(
    blankToNull,
    z.string().trim().max(max, `Use ${max} characters or fewer.`).nullable(),
  );

export const optionalInt = (min: number, max: number) =>
  z.preprocess(
    blankToNull,
    z.coerce.number().int("Enter a whole number.").min(min).max(max).nullable(),
  );

export const optionalNumber = (min: number, max: number) =>
  z.preprocess(blankToNull, z.coerce.number().min(min).max(max).nullable());

export const optionalDate = z.preprocess(blankToNull, z.iso.date("Enter a valid date.").nullable());

export const checkbox = z.preprocess((value) => value === "on" || value === "true", z.boolean());
