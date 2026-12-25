import type { Locale } from "@/i18n/config";

/** Query keys of the library page. The homepage links to them */
export type FilterKey = "subject" | "category" | "level" | "language";

export const libraryPath = (locale: Locale) => `/${locale}/resources`;

export const resourcePath = (locale: Locale, slug: string) => `${libraryPath(locale)}/${slug}`;

export const filterLink = (locale: Locale, key: FilterKey, value: string) =>
  `${libraryPath(locale)}?${new URLSearchParams({ [key]: value })}`;
