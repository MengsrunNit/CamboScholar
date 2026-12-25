import { afterEach, describe, expect, it, vi } from "vitest";
import { authenticate } from "./api";

const json = (status: number, body: object = {}) => new Response(JSON.stringify(body), { status });

function apiAnswers(...responses: Response[]) {
  const fetch = vi.fn();
  for (const response of responses) fetch.mockResolvedValueOnce(response);
  vi.stubGlobal("fetch", fetch);
}

afterEach(() => vi.unstubAllGlobals());

describe("authenticate", () => {
  const token = json.bind(null, 200, { access_token: "t" });

  it("returns the token of an administrator", async () => {
    apiAnswers(token(), json(200, { role: "admin" }));
    expect(await authenticate("a@example.com", "password")).toEqual({ token: "t" });
  });

  it("gives no token to another role", async () => {
    apiAnswers(token(), json(200, { role: "student" }));
    expect(await authenticate("s@example.com", "password")).toEqual({ error: "notAdmin" });
  });

  it.each([
    [401, "invalid"],
    [422, "invalid"],
    [403, "notAdmin"],
    [500, "unavailable"],
  ])("reads status %i as %s", async (status, error) => {
    apiAnswers(json(status));
    expect(await authenticate("a@example.com", "password")).toEqual({ error });
  });

  it("reports an API that cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    expect(await authenticate("a@example.com", "password")).toEqual({ error: "unavailable" });
  });
});
