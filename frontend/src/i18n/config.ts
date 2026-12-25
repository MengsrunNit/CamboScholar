export const locales = ["en", "km"] as const;
export type Locale = (typeof locales)[number];

// English until the Khmer text has been reviewed
export const defaultLocale: Locale = "en";

export const localeCookie = "locale";

/** Each language is named in its own script, whatever the page language */
export const localeNames: Record<Locale, string> = { en: "English", km: "ខ្មែរ" };

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

/** The same page in another language: swaps the first path segment and keeps the query */
export function localizedPath(pathname: string, locale: Locale, query = ""): string {
  const segments = pathname.split("/").filter(Boolean);
  if (isLocale(segments[0])) segments.shift();

  const path = `/${[locale, ...segments].join("/")}`;
  return query ? `${path}?${query}` : path;
}
