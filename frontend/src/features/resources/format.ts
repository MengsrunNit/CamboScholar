import type { Locale } from "@/i18n/config";
import type { Term } from "./types";

export const termName = (terms: Term[], slug: string, locale: Locale) =>
  terms.find((term) => term.slug === slug)?.name[locale] ?? slug;

export const formatFileSize = (bytes: number, locale: Locale) =>
  new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "megabyte",
    maximumFractionDigits: 1,
  }).format(bytes / 1_000_000);

/** For an ISO date. UTC keeps the day the same on every server */
export const formatDate = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));

export const subjectCovers: Record<string, string> = {
  mathematics: "bg-subject-mathematics",
  science: "bg-subject-science",
  khmer: "bg-subject-khmer",
  english: "bg-subject-english",
  "social-studies": "bg-subject-social",
  ict: "bg-subject-ict",
};
