import { expect, test } from "./support/fixtures";

test.beforeEach(async ({ portfolioPage }) => {
  await portfolioPage.gotoLoaded();
});

test.describe("transaction dialog", () => {
  test.beforeEach(async ({ portfolioPage }) => {
    await portfolioPage.openTransactionDialog();
  });

  test("form", async ({ portfolioPage: { dialog } }) => {
    await expect(dialog).toHaveScreenshot("transaction-dialog.png");
  });

  test("validation errors", async ({ portfolioPage: { dialog } }) => {
    await dialog.getByLabel("Time").fill("23:59");
    await dialog.getByLabel("Quantity").fill("1");
    await dialog.getByRole("button", { name: "Add Buy Transaction" }).click();

    await expect(dialog.getByText("Can't be in the future")).toBeVisible();
    await expect(dialog).toHaveScreenshot("transaction-dialog-errors.png");
  });

  test("coin list", async ({ page, portfolioPage: { dialog } }) => {
    await dialog.getByLabel("Asset").click();

    await expect(page.getByRole("option", { name: "Dogecoin" })).toBeVisible();
    await expect(page).toHaveScreenshot("transaction-dialog-coins.png");
  });

  test("calendar", async ({ page, portfolioPage: { dialog } }) => {
    await dialog.getByRole("button", { name: /^Date/ }).click();

    await expect(page.getByRole("grid")).toBeVisible();
    await expect(page).toHaveScreenshot("transaction-dialog-calendar.png");
  });
});

test("edit portfolio dialog", async ({ portfolioPage }) => {
  await portfolioPage.chooseAction("Edit Portfolio");

  await expect(portfolioPage.dialog).toHaveScreenshot(
    "edit-portfolio-dialog.png"
  );
});

test("portfolio icon picker", async ({ page, portfolioPage }) => {
  await portfolioPage.chooseAction("Edit Portfolio");
  await portfolioPage.dialog
    .getByRole("button", { name: "Change", exact: true })
    .click();
  // The preview follows the mouse, so move it off the icons.
  await page.mouse.move(0, 0);

  await expect(
    portfolioPage.dialog.getByRole("button", { name: "Apply Icon" })
  ).toBeVisible();
  await expect(portfolioPage.dialog).toHaveScreenshot(
    "portfolio-icon-picker.png"
  );
});

test("remove portfolio confirmation", async ({ page, portfolioPage }) => {
  await portfolioPage.chooseAction("Remove Portfolio");

  await expect(page.getByRole("alertdialog")).toHaveScreenshot(
    "remove-portfolio-dialog.png"
  );
});
