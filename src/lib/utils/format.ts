export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCompactCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("en-US").format(num);
}

export function formatCompactNumber(num: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(num);
}

export function formatPercentage(value: number, decimals = 1): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(decimals)}%`;
}

export function formatDiscountPercentage(retailPrice: number, ourPrice: number): number {
  return Math.round(((retailPrice - ourPrice) / retailPrice) * 100);
}

export function calculateAnnualSavings(monthlyPrice: number, annualPrice: number): number {
  return monthlyPrice * 12 - annualPrice;
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trimEnd() + "...";
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  const masked = name.charAt(0) + "***" + name.charAt(name.length - 1);
  return `${masked}@${domain}`;
}

export function maskString(str: string, visibleChars = 4): string {
  if (str.length <= visibleChars) return str;
  return str.slice(0, visibleChars) + "••••" + str.slice(-1);
}
