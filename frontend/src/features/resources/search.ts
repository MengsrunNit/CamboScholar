import type { LibraryQuery } from "./query";
import type { Resource } from "./types";

export const pageSize = 12;

export type SearchResult = { items: Resource[]; total: number; page: number; totalPages: number };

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
      oneOf(query.subject, r.subject) &&
      oneOf(query.category, r.category) &&
      (query.level.length === 0 || r.levels.some((level) => query.level.includes(level))) &&
      (query.language.length === 0 || matchesLanguage(r, query.language)),
  );

  const collator = new Intl.Collator(["km", "en"]);
  matches.sort(
    query.sort === "title"
      ? (a, b) => collator.compare(a.title, b.title)
      : (a, b) => b.publishedAt.localeCompare(a.publishedAt),
  );

  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(query.page, totalPages);

  return {
    items: matches.slice((page - 1) * pageSize, page * pageSize),
    total: matches.length,
    page,
    totalPages,
  };
}
