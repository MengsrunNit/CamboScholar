import type { LibraryQuery } from "./query";
import type { Resource } from "./types";

export const pageSize = 12;

export type SearchResult = {
  /** The resources on this page, newest year first */
  items: Resource[];
  total: number;
  /** Matches per year, counted over all pages */
  yearTotals: Record<number, number>;
  page: number;
  totalPages: number;
};

/** Splits a page into runs of the same year, keeping the order */
export function groupByYear(items: Resource[]): { year: number; items: Resource[] }[] {
  const groups = new Map<number, Resource[]>();
  for (const item of items) groups.set(item.year, [...(groups.get(item.year) ?? []), item]);
  return [...groups].map(([year, items]) => ({ year, items }));
}

/** The API must normalize the same way (MVP plan, section 4, Khmer search) */
export const normalize = (text: string) =>
  text.normalize("NFC").replaceAll("\u200B", "").toLocaleLowerCase();

const matchesLanguage = (resource: Resource, wanted: string[]) =>
  // A bilingual resource is also a Khmer one and an English one
  wanted.includes(resource.language) ||
  (resource.language === "bilingual" && (wanted.includes("km") || wanted.includes("en")));

export function searchResources(all: Resource[], query: LibraryQuery): SearchResult {
  const words = normalize(query.q);
  const oneOf = (wanted: string[], value: string) => wanted.length === 0 || wanted.includes(value);

  // Within a filter any choice matches; across filters all must match
  const matches = all.filter(
    (r) =>
      (!words || [r.title, r.description, r.author].some((text) => normalize(text).includes(words))) &&
      (query.year === null || r.year === query.year) &&
      oneOf(query.subject, r.subject) &&
      oneOf(query.category, r.category) &&
      (query.level.length === 0 || r.levels.some((level) => query.level.includes(level))) &&
      (query.language.length === 0 || matchesLanguage(r, query.language)),
  );

  const collator = new Intl.Collator(["km", "en"]);
  // Always grouped by year, latest first. The sort choice orders resources within a year
  matches.sort(
    (a, b) =>
      b.year - a.year ||
      (query.sort === "title"
        ? collator.compare(a.title, b.title)
        : b.publishedAt.localeCompare(a.publishedAt)),
  );

  const yearTotals: Record<number, number> = {};
  for (const { year } of matches) yearTotals[year] = (yearTotals[year] ?? 0) + 1;

  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(query.page, totalPages);

  return {
    items: matches.slice((page - 1) * pageSize, page * pageSize),
    total: matches.length,
    yearTotals,
    page,
    totalPages,
  };
}
