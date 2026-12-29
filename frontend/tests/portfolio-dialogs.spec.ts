import { expect, test } from "./fixtures";
import { COINS } from "./support/mock-data";

test.beforeEach(async ({ portfolioPage }) => {
  await portfolioPage.gotoLoaded();
});

test.describe("transaction dialog", () => {
  test.beforeEach(async ({ portfolioPage }) => {
    await portfolioPage.openTransactionDialog();
  });

  test("form", async ({ portfolioPage: { transactionDialog } }) => {
    await expect(transactionDialog.root).toHaveScreenshot(
      "transaction-dialog.png"
    );
  });

  test("validation errors", async ({
    portfolioPage: { transactionDialog },
  }) => {
    await transactionDialog.submit({ quantity: "1", time: "23:59" });

    await expect(transactionDialog.futureTimeError).toBeVisible();
    await expect(transactionDialog.root).toHaveScreenshot(
      "transaction-dialog-errors.png"
    );
  });

  test("selling too much", async ({ portfolioPage: { transactionDialog } }) => {
    await transactionDialog.sell("3");

    await expect(transactionDialog.notEnoughCoinsError).toBeVisible();
    await expect(transactionDialog.root).toHaveScreenshot(
      "transaction-dialog-sell-errors.png"
    );
  });

  test("coin list", async ({ page, portfolioPage: { transactionDialog } }) => {
    await transactionDialog.openCoinList();

    await expect(transactionDialog.coinOptions).toHaveCount(COINS.length);
    await expect(page).toHaveScreenshot("transaction-dialog-coins.png");
  });

  test("calendar", async ({ page, portfolioPage: { transactionDialog } }) => {
    await transactionDialog.openCalendar();

    await expect(transactionDialog.calendar).toBeVisible();
    await expect(page).toHaveScreenshot("transaction-dialog-calendar.png");
  });
});

test.describe("portfolio dialog", () => {
  test.beforeEach(async ({ portfolioPage }) => {
    await portfolioPage.openEditDialog();
  });

  test("form", async ({ portfolioPage: { portfolioDialog } }) => {
    await expect(portfolioDialog.nameField).toHaveValue("Main Portfolio");
    await expect(portfolioDialog.root).toHaveScreenshot(
      "edit-portfolio-dialog.png"
    );
  });

  test("icon picker", async ({ portfolioPage: { portfolioDialog } }) => {
    await portfolioDialog.openIconPicker();

    await expect(portfolioDialog.applyIconButton).toBeVisible();
    await expect(portfolioDialog.root).toHaveScreenshot(
      "portfolio-icon-picker.png"
    );
  });
});

test("remove portfolio confirmation", async ({ portfolioPage }) => {
  await portfolioPage.openRemoveDialog();

  await expect(portfolioPage.removeDialog).toHaveScreenshot(
    "remove-portfolio-dialog.png"
  );
});
