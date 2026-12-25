import type { FilterKey } from "./links";
import type { ResourceLanguage, Taxonomy, Term } from "./types";

export const sortOptions = ["newest", "title"] as const;
export const languageOptions: ResourceLanguage[] = ["km", "en", "bilingual"];

export type LibraryQuery = Record<FilterKey, string[]> & {
  q: string;
  year: number | null;
  sort: (typeof sortOptions)[number];
  page: number;
};

export type SearchParams = Record<string, string | string[] | undefined>;

const list = (value: string | string[] | undefined) => (value === undefined ? [] : [value].flat());
const first = (value: string | string[] | undefined) => list(value)[0] ?? "";

/** Reads the address. Anything unknown is ignored, so an edited link never fails */
export function parseQuery(params: SearchParams, taxonomy: Taxonomy): LibraryQuery {
  const known = (values: string[], allowed: string[]) => [
    ...new Set(values.filter((value) => allowed.includes(value))),
  ];
  const slugs = (terms: Term[]) => terms.map((term) => term.slug);
  const sort = first(params.sort);
  const page = Number(first(params.page));
  const year = first(params.year);

  return {
    q: first(params.q).trim().slice(0, 100),
    year: /^\d{4}$/.test(year) ? Number(year) : null,
    subject: known(list(params.subject), slugs(taxonomy.subjects)),
    category: known(list(params.category), slugs(taxonomy.categories)),
    level: known(list(params.level), slugs(taxonomy.levels)),
    language: known(list(params.language), languageOptions),
    sort: sortOptions.find((option) => option === sort) ?? "newest",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** The address for a query, leaving out defaults */
export function toSearchString(query: LibraryQuery): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  for (const key of ["subject", "category", "level", "language"] as const) {
    for (const value of query[key]) params.append(key, value);
  }
  if (query.year) params.set("year", String(query.year));
  if (query.sort !== "newest") params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  return params.toString();
}

export const activeFilterCount = (query: LibraryQuery) =>
  query.subject.length +
  query.category.length +
  query.level.length +
  query.language.length +
  (query.year ? 1 : 0);
