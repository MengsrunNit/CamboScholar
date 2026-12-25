import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, email: string, password = "correct-password") {
  await page.goto("/en/admin/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

// Next adds its own empty alert to every page
const alert = (page: Page) => page.locator("main").getByRole("alert");

test("the dashboard needs a sign-in", async ({ page }) => {
  await page.goto("/en/admin");
  await expect(page).toHaveURL("/en/admin/sign-in");
});

test("a made-up cookie does not open the dashboard", async ({ page, context }) => {
  await context.addCookies([{ name: "admin_session", value: "forged", url: "http://localhost:3100" }]);
  await page.goto("/en/admin");
  await expect(page).toHaveURL("/en/admin/sign-in");
});

test("an administrator signs in and out", async ({ page, context }) => {
  await signIn(page, "admin@example.com");

  await expect(page).toHaveURL("/en/admin");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Test Admin")).toBeVisible();
  const [cookie] = await context.cookies();
  expect(cookie).toMatchObject({ name: "admin_session", httpOnly: true, sameSite: "Lax" });

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/en/admin/sign-in");
  await page.goto("/en/admin");
  await expect(page).toHaveURL("/en/admin/sign-in");
});

test("a wrong password is refused and the email is kept", async ({ page }) => {
  await signIn(page, "admin@example.com", "wrong-password");

  await expect(alert(page)).toHaveText("Wrong email or password.");
  await expect(page.getByLabel("Email")).toHaveValue("admin@example.com");
});

test("a student is refused", async ({ page, context }) => {
  await signIn(page, "student@example.com");

  await expect(alert(page)).toHaveText("This account cannot use the admin area.");
  expect(await context.cookies()).toEqual([]);
});

for (const [name, path] of [
  ["sign-in", "/km/admin/sign-in"],
  ["dashboard", "/en/admin"],
]) {
  test(`${name} has no accessibility violations or sideways scroll`, async ({ page }) => {
    if (name === "dashboard") {
      await signIn(page, "admin@example.com");
      await expect(page).toHaveURL(path);
    } else await page.goto(path);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}
