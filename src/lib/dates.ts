import type { Locale } from "@/lib/i18n";

export function formatDate(locale: Locale, isoDate: string | null) {
  if (!isoDate) {
    return "";
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoDate));
}

export function toDateTimeLocalValue(isoDate: string | null) {
  if (!isoDate) {
    return "";
  }

  const date = new Date(isoDate);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}
