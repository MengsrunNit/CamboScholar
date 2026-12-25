import { mockResources, taxonomy } from "./mockData";
import type { Resource, Taxonomy } from "./types";

/** Pages read resources only through this. Slice 2 adds an implementation backed by the API */
export interface ResourceRepository {
  taxonomy(): Promise<Taxonomy>;
  recent(limit: number): Promise<Resource[]>;
}

const newestFirst = (a: Resource, b: Resource) => b.publishedAt.localeCompare(a.publishedAt);

export const resourceRepository: ResourceRepository = {
  async taxonomy() {
    return taxonomy;
  },
  async recent(limit) {
    return [...mockResources].sort(newestFirst).slice(0, limit);
  },
};
