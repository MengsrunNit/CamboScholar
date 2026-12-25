import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("has one top-level heading with the product name", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("CamboScholar");
  });
});
