import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/[locale]/page";

const render = async (locale: string) =>
  renderToStaticMarkup(await HomePage({ params: Promise.resolve({ locale }) }));

describe("homepage", () => {
  it.each(["en", "km"])("searches and links to the %s library", async (locale) => {
    const html = await render(locale);

    expect(html).toContain(`action="/${locale}/resources"`);
    expect(html).toContain('name="q"');
    expect(html).toContain(`href="/${locale}/resources?subject=mathematics"`);
    expect(html).toContain(`href="/${locale}/resources?category=textbook"`);
    expect(html).toContain(`href="/${locale}/resources?level=primary"`);
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it("shows three recent resources and says they are sample data", async () => {
    const html = await render("en");

    expect(html.match(/<h3/g)).toHaveLength(3);
    expect(html).toContain("Sample data");
  });
});
