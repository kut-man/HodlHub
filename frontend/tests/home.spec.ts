import { expect, test } from "./fixtures";

test.use({ responses: { "/user": { status: 401 } } });

test.beforeEach(async ({ homePage }) => {
  await homePage.goto();
  await expect(homePage.heading).toBeVisible();
});

test("home page", async ({ page }) => {
  await expect(page).toHaveScreenshot("home.png", { fullPage: true });
});

test("log in dialog", async ({ homePage }) => {
  await homePage.openLogInDialog();

  await expect(homePage.authDialog).toHaveScreenshot("log-in-dialog.png");
});

test("sign up dialog with validation errors", async ({ homePage }) => {
  await homePage.openSignUpDialog();
  await homePage.submitSignUp();

  await expect(homePage.fieldErrors).toHaveCount(4);
  await expect(homePage.authDialog).toHaveScreenshot(
    "sign-up-dialog-errors.png"
  );
});
