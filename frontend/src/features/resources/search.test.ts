import { describe, expect, it } from "vitest";
import { mockResources, taxonomy } from "./mockData";
import { parseQuery, toSearchString, type SearchParams } from "./query";
import { groupByYear, searchResources } from "./search";

const search = (params: SearchParams = {}) =>
  searchResources(mockResources, parseQuery(params, taxonomy));

describe("parseQuery", () => {
  it("ignores unknown values and repairs bad numbers", () => {
    const query = parseQuery(
      { subject: ["science", "astrology", "science"], sort: "random", page: "-3" },
      taxonomy,
    );

    expect(query).toMatchObject({ subject: ["science"], sort: "newest", page: 1 });
  });

  it("survives a round trip through the address", () => {
    const query = parseQuery(
      { q: "ab", subject: ["science", "ict"], level: "primary", sort: "title", page: "2" },
      taxonomy,
    );
    const params = new URLSearchParams(toSearchString(query));
    const again = Object.fromEntries([...params.keys()].map((key) => [key, params.getAll(key)]));

    expect(parseQuery(again, taxonomy)).toEqual(query);
  });
});

describe("searchResources", () => {
  it("returns a page of everything when nothing is asked", () => {
    expect(search()).toMatchObject({ total: 30, page: 1, totalPages: 3 });
    expect(search().items).toHaveLength(12);
  });

  it("matches text whatever the case", () => {
    expect(search({ q: "GEOMETRY" }).items.map((r) => r.title)).toEqual(["Geometry Practice Book"]);
  });

  it("finds Khmer text inside a title, ignoring zero-width spaces", () => {
    const titles = search({ q: "ពិជ\u200Bគណិត" }).items.map((r) => r.title);

    expect(titles).toEqual(["មូលដ្ឋានគ្រឹះនៃពិជគណិត"]);
  });

  it("widens within a filter and narrows across filters", () => {
    const science = search({ subject: "science" }).total;
    const either = search({ subject: ["science", "ict"] }).total;
    const primary = search({ subject: ["science", "ict"], level: "primary" });

    expect(either).toBeGreaterThan(science);
    expect(primary.total).toBeLessThan(either);
    expect(primary.items.every((r) => r.levels.includes("primary"))).toBe(true);
  });

  it("includes bilingual resources under Khmer and under English", () => {
    for (const language of ["km", "en"]) {
      const found = searchResources(mockResources, parseQuery({ language }, taxonomy));
      const all = mockResources.filter((r) => r.language === language || r.language === "bilingual");

      expect(found.total).toBe(all.length);
    }
  });

  it("groups by year, latest first, and counts each year over all pages", () => {
    const result = search();
    const years = groupByYear(result.items).map((group) => group.year);

    expect(years).toEqual([...years].sort((a, b) => b - a));
    expect(years[0]).toBe(2025);
    expect(result.yearTotals[2025]).toBe(mockResources.filter((r) => r.year === 2025).length);
  });

  it("orders within a year by the chosen sort", () => {
    for (const group of groupByYear(search().items)) {
      const dates = group.items.map((r) => r.publishedAt);
      expect(dates).toEqual([...dates].sort().reverse());
    }
    for (const group of groupByYear(search({ sort: "title" }).items)) {
      const titles = group.items.map((r) => r.title);
      expect(titles).toEqual([...titles].sort(new Intl.Collator(["km", "en"]).compare));
    }
  });

  it("filters by year and ignores a year that is not one", () => {
    const result = search({ year: "2023" });

    expect(result.items.every((r) => r.year === 2023)).toBe(true);
    expect(result.total).toBeGreaterThan(0);
    expect(search({ year: "soon" }).total).toBe(30);
  });

  it("shows the last page when asked for one beyond it", () => {
    expect(search({ page: "99" })).toMatchObject({ page: 3, totalPages: 3 });
  });

  it("reports no results without failing", () => {
    expect(search({ q: "no such thing" })).toMatchObject({ items: [], total: 0, totalPages: 1 });
  });
});
