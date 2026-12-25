import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";
import { isLocale, localizedPath } from "./config";
import { en } from "./en";
import { km } from "./km";

function strings(node: object, path = ""): [string, string][] {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === "string" ? [[path + key, value]] : strings(value, `${path}${key}.`),
  );
}

describe("dictionaries", () => {
  it("have the same keys", () => {
    expect(strings(km).map(([key]) => key)).toEqual(strings(en).map(([key]) => key));
  });

  it("have Khmer text for every Khmer entry", () => {
    for (const [key, value] of strings(km)) {
      expect(value, key).toMatch(/\p{Script=Khmer}/u);
    }
  });
});

describe("localizedPath", () => {
  it.each([
    ["/", "km", "", "/km"],
    ["/en", "km", "", "/km"],
    ["/en/resources", "km", "q=math&page=2", "/km/resources?q=math&page=2"],
    ["/resources", "en", "", "/en/resources"],
  ] as const)("%s to %s", (path, locale, query, expected) => {
    expect(localizedPath(path, locale, query)).toBe(expected);
  });

  it("does not treat other segments as languages", () => {
    expect(isLocale("fr")).toBe(false);
  });
});

describe("proxy", () => {
  const visit = (path: string, cookie?: string) =>
    proxy(new NextRequest(`http://localhost${path}`, { headers: cookie ? { cookie } : {} }));
  const target = (path: string, cookie?: string) => visit(path, cookie).headers.get("location");

  it("uses English by default", () => {
    expect(target("/")).toBe("http://localhost/en");
  });

  it("uses the saved language and keeps the query", () => {
    expect(target("/resources?q=a", "locale=km")).toBe("http://localhost/km/resources?q=a");
  });

  it("ignores an unknown saved language", () => {
    expect(target("/", "locale=fr")).toBe("http://localhost/en");
  });

  it("leaves addresses that already name a language", () => {
    expect(target("/km", "locale=en")).toBeNull();
  });
});
