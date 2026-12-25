import { mockResources, taxonomy } from "./mockData";
import type { LibraryQuery } from "./query";
import { searchResources, type SearchResult } from "./search";
import type { Resource, Taxonomy } from "./types";

/** Pages read resources only through this. Slice 2 adds an implementation backed by the API */
export interface ResourceRepository {
  taxonomy(): Promise<Taxonomy>;
  recent(limit: number): Promise<Resource[]>;
  /** Years that have resources, latest first, and the size of the whole library */
  summary(): Promise<{ years: number[]; total: number }>;
  search(query: LibraryQuery): Promise<SearchResult>;
  /** null when there is no such resource */
  bySlug(slug: string): Promise<Resource | null>;
}

const newestFirst = (a: Resource, b: Resource) => b.publishedAt.localeCompare(a.publishedAt);

export const resourceRepository: ResourceRepository = {
  async taxonomy() {
    return taxonomy;
  },
  async summary() {
    const years = [...new Set(mockResources.map((r) => r.year))].sort((a, b) => b - a);
    return { years, total: mockResources.length };
  },
  async search(query) {
    return searchResources(mockResources, query);
  },
  async bySlug(slug) {
    return mockResources.find((r) => r.slug === slug) ?? null;
  },
  async recent(limit) {
    return [...mockResources].sort(newestFirst).slice(0, limit);
  },
};
