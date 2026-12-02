import type { Locale } from "@/i18n/routing";

export function formatPrice(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "UAH",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

type DurationUnit = (key: "minutes" | "hours", values: { n: number }) => string;

export function formatDuration(minutes: number | null | undefined, t: DurationUnit): string {
  if (!minutes || minutes <= 0) return "";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 ? t("hours", { n: hours }) : "", rest > 0 ? t("minutes", { n: rest }) : ""]
    .filter(Boolean)
    .join(" ");
}

export function yearsSince(startYear: number | null | undefined, now: Date): number | null {
  if (!startYear) return null;
  return Math.max(0, now.getFullYear() - startYear);
}

export function phoneHref(phone: string | null | undefined): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (!digits) return null;
  return `tel:${(phone ?? "").trim().startsWith("+") ? "+" : ""}${digits}`;
}

export function formatPhone(phone: string): string {
  const match = /^\+380(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(phone.trim());
  return match ? `+380 ${match[1]} ${match[2]} ${match[3]} ${match[4]}` : phone.trim();
}
