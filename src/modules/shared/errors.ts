/** An expected failure whose message is safe to show to the user. */
export class DomainError extends Error {
  constructor(
    message: string,
    readonly code: "invalid" | "not_found" | "conflict" | "forbidden" | "rate_limited" = "invalid",
  ) {
    super(message);
    this.name = "DomainError";
  }
}

/** Postgres SQLSTATE of a driver error, looking through ORM wrappers. */
export function pgErrorCode(error: unknown): string | undefined {
  let current = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth += 1) {
    const code = (current as { code?: unknown }).code;
    if (typeof code === "string" && /^[0-9A-Z]{5}$/.test(code)) return code;
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}
