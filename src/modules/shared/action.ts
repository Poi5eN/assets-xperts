import "server-only";

import { unstable_rethrow } from "next/navigation";

import { DomainError } from "./errors";
import { type FormState, formValues } from "./form";

/** Runs an action body and converts failures into form state without leaking internals. */
export async function runAction(
  data: FormData,
  body: () => Promise<FormState>,
): Promise<FormState> {
  try {
    return await body();
  } catch (error) {
    // redirect() and notFound() are implemented as thrown errors.
    unstable_rethrow(error);
    if (error instanceof DomainError) {
      return { status: "error", message: error.message, values: formValues(data) };
    }
    console.error("Action failed", error);
    return {
      status: "error",
      message: "Something went wrong and nothing was saved. Try again.",
      values: formValues(data),
    };
  }
}
