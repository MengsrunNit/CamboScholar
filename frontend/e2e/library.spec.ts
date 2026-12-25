import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Cards are h4 under a year in the library
const cards = (page: Page) => page.locator("main h4");

/** Opens the filter section, which starts closed */
async function openFilters(page: Page) {
  const toggle = page.locator("[data-filter-toggle]");
  await toggle.waitFor({ state: "attached" });

  // A click before the page is interactive does nothing, so repeat until it opens
  await expect(async () => {
    if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
  }).toPass();
}

test("homepage search opens the library with the words", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("searchbox").fill("geometry");
  await page.getByRole("button", { name: "Search" }).click();

  await expect(page).toHaveURL(/\/en\/resources\?q=geometry/);
  await expect(cards(page)).toHaveText(["Geometry Practice Book"]);
  await expect(page.getByRole("searchbox")).toHaveValue("geometry");
});

for (const [shortcut, key, value] of [
  ["Science", "subject", "science"],
  ["Lesson notes", "category", "notes"],
  ["Primary", "level", "primary"],
]) {
  test(`homepage ${key} shortcut applies the filter`, async ({ page }) => {
    await page.goto("/en");
    await page.getByRole("link", { name: shortcut, exact: true }).click();

    await expect(page).toHaveURL(`/en/resources?${key}=${value}`);
    await openFilters(page);
    await expect(page.getByRole("checkbox", { name: shortcut, exact: true })).toBeChecked();
  });
}

test("filters stay out of the way until asked for", async ({ page }) => {
  await page.goto("/en/resources");
  const science = page.getByRole("checkbox", { name: "Science" });
  await expect(science).toBeHidden();

  await openFilters(page);
  await expect(science).toBeVisible();

  await page.locator("[data-filter-toggle]").click();
  await expect(science).toBeHidden();
});

test("combined filters stay through reload and back", async ({ page }) => {
  await page.goto("/en/resources");
  await openFilters(page);
  await page.getByRole("checkbox", { name: "Science" }).check();
  await page.getByRole("checkbox", { name: "Computer skills" }).check();
  await page.getByRole("checkbox", { name: "Primary" }).check();
  await page.getByRole("button", { name: "Apply filters" }).click();

  await expect(page).toHaveURL(/subject=science.*subject=ict.*level=primary|level=primary.*subject=science/);
  await expect(page.getByRole("status")).toHaveText("Showing 2 of 30 resources");

  await page.reload();
  await expect(page.getByRole("status")).toHaveText("Showing 2 of 30 resources");

  await openFilters(page);
  await page.getByRole("link", { name: "Clear all" }).click();
  await expect(page.getByRole("status")).toHaveText("Showing 30 of 30 resources");

  await page.goBack();
  await expect(page.getByRole("status")).toHaveText("Showing 2 of 30 resources");
  await openFilters(page);
  await expect(page.getByRole("checkbox", { name: "Science" })).toBeChecked();
});

test("results are separated by year, and one year can be chosen", async ({ page }) => {
  await page.goto("/en/resources");
  const years = page.locator("main h3");
  await expect(years.first()).toHaveText("2025");

  await openFilters(page);
  await page.getByRole("combobox", { name: "Year" }).selectOption("2023");
  await page.getByRole("button", { name: "Apply filters" }).click();

  await expect(page).toHaveURL(/year=2023/);
  await expect(years).toHaveText(["2023"]);
});

test("pagination keeps the sort order", async ({ page }) => {
  await page.goto("/en/resources?sort=title");
  await expect(cards(page)).toHaveCount(12);

  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL("/en/resources?sort=title&page=2");
  await expect(cards(page)).toHaveCount(12);
});

test("an empty result offers a way out", async ({ page }) => {
  await page.goto("/en/resources?q=nothinglikethis");
  await expect(page.getByRole("heading", { name: "No resources found" })).toBeVisible();

  await page.locator("main").getByRole("link", { name: "Clear all" }).last().click();
  await expect(cards(page)).toHaveCount(12);
});

test("switching language keeps the search and filters", async ({ page }) => {
  await page.goto("/en/resources?subject=science");
  await page.getByRole("link", { name: "ខ្មែរ" }).click();

  await expect(page).toHaveURL("/km/resources?subject=science");
  await expect(page.locator("html")).toHaveAttribute("lang", "km");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("search and filters still work", async ({ page }) => {
    await page.goto("/en");
    await page.getByRole("searchbox").fill("geometry");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(cards(page)).toHaveText(["Geometry Practice Book"]);

    await expect(page.getByRole("checkbox", { name: "Science" })).toBeVisible();
  });
});

test("a card opens the detail page, which leads back to the library", async ({ page }) => {
  await page.goto("/en/resources?q=geometry");
  await page.getByRole("link", { name: "Geometry Practice Book" }).click();

  await expect(page).toHaveURL("/en/resources/sample-3");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Geometry Practice Book");
  for (const label of ["Source", "Licence", "Attribution", "File"]) {
    await expect(page.locator("dt", { hasText: label })).toBeVisible();
  }

  await page.getByRole("link", { name: "Back to the library" }).click();
  await expect(page).toHaveURL("/en/resources");
});

test("an unknown resource is not found", async ({ page }) => {
  const response = await page.goto("/en/resources/no-such-resource");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

for (const path of ["/en", "/km", "/en/resources", "/km/resources?q=nothing", "/en/resources/sample-1", "/km/resources/sample-2"]) {
  test(`${path} has no accessibility violations or sideways scroll`, async ({ page }) => {
    await page.goto(path);
    if (/resources($|\?)/.test(path)) await openFilters(page);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}
