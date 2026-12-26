import { expect, test } from "./fixtures";

test("not found page", async ({ page, notFoundPage }) => {
  await notFoundPage.goto();

  await expect(notFoundPage.message).toBeVisible();
  await expect(page).toHaveScreenshot("not-found.png");
});
