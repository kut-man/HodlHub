import { expect, test } from "./support/fixtures";

test.use({ responses: { "/user": { status: 401 } } });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("home page", async ({ page }) => {
  await expect(page).toHaveScreenshot("home.png", { fullPage: true });
});

test("log in dialog", async ({ page }) => {
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Log In" })
    .click();

  await expect(page.getByRole("dialog")).toHaveScreenshot("log-in-dialog.png");
});

test("sign up dialog with validation errors", async ({ page }) => {
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Sign Up" })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Create Account" }).click();

  await expect(dialog.getByRole("alert").first()).toBeVisible();
  await expect(dialog).toHaveScreenshot("sign-up-dialog-errors.png");
});
