export function isStaticDataMode(): boolean {
  return process.env.STATIC_DATA_ONLY === "true";
}
