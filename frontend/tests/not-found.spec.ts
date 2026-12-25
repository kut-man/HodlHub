import { expect, test } from "./support/fixtures";

test("not found page", async ({ page }) => {
  await page.goto("/missing");

  await expect(page.getByText("Page not found")).toBeVisible();
  await expect(page).toHaveScreenshot("not-found.png");
});
