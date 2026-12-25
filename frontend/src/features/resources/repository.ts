import { mockResources, taxonomy } from "./mockData";
import type { LibraryQuery } from "./query";
import { searchResources, type SearchResult } from "./search";
import type { Resource, Taxonomy } from "./types";

/** Pages read resources only through this. Slice 2 adds an implementation backed by the API */
export interface ResourceRepository {
  taxonomy(): Promise<Taxonomy>;
  recent(limit: number): Promise<Resource[]>;
  search(query: LibraryQuery): Promise<SearchResult>;
}

const newestFirst = (a: Resource, b: Resource) => b.publishedAt.localeCompare(a.publishedAt);

export const resourceRepository: ResourceRepository = {
  async taxonomy() {
    return taxonomy;
  },
  async search(query) {
    return searchResources(mockResources, query);
  },
  async recent(limit) {
    return [...mockResources].sort(newestFirst).slice(0, limit);
  },
};
