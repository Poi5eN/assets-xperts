const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const monthYear = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const fullDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export const formatSqft = (sqft: number) => `${number.format(sqft)} sq ft`;

export function formatAreaRange(min: number, max: number): string {
  return min === max ? formatSqft(min) : `${number.format(min)} to ${formatSqft(max)}`;
}

/** Indian short scale: lakh and crore. */
export function formatInr(amount: number): string {
  const trim = (value: number) => String(Number(value.toFixed(2)));
  if (amount >= 1e7) return `₹${trim(amount / 1e7)} Cr`;
  if (amount >= 1e5) return `₹${trim(amount / 1e5)} L`;
  return `₹${number.format(amount)}`;
}

export type PriceBasis = "per_sqft_month" | "per_month" | "per_sqft" | "total";

const basisSuffix: Record<PriceBasis, string> = {
  per_sqft_month: " per sq ft a month",
  per_month: " a month",
  per_sqft: " per sq ft",
  total: "",
};

export function formatPrice(amount: number | null, basis: PriceBasis | null): string {
  if (amount === null || basis === null) return "Price on request";
  return `${formatInr(amount)}${basisSuffix[basis]}`;
}

export const formatMonth = (isoDate: string): string => {
  if (!isoDate) return "";
  const trimmed = isoDate.trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? `${trimmed}T00:00:00Z`
    : /^\d{4}-\d{2}$/.test(trimmed)
      ? `${trimmed}-01T00:00:00Z`
      : trimmed;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return trimmed;
  return monthYear.format(date);
};
export const formatDate = (date: Date) => fullDate.format(date);

/** Today's date in the business time zone, as YYYY-MM-DD. */
export const todayIso = (now: Date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/, "");
}

export const titleCase = (value: string) =>
  value.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
