import { expect, test } from "./fixtures";
import { COINS, TRANSACTIONS } from "./support/mock-data";

// A JavaScript number would round it.
const LONG_QUANTITY = "12345678901.1234574";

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

test.describe("without live prices", () => {
  test.use({
    responses: {
      "/coin": { data: COINS.map(({ ticker, name }) => ({ ticker, name })) },
    },
  });

  test("add transaction accepts a typed price", async ({
    page,
    portfolioPage,
  }) => {
    await portfolioPage.openTransactionDialog();

    const { priceField, quantityField, submitButton } =
      portfolioPage.transactionDialog;
    await expect(priceField).toHaveValue("");
    await quantityField.fill("1");
    await priceField.fill("90000");

    const saved = page.waitForRequest("**/api/transaction");
    await submitButton.click();

    expect((await saved).postDataJSON()).toMatchObject({
      coin: "BTC",
      pricePerCoin: "90000",
    });
  });
});

test("portfolio stays when it can't be refreshed", async ({
  page,
  portfolioPage,
}) => {
  let failedRequests = 0;
  await page.route("**/api/portfolio/1", (route) => {
    failedRequests++;
    return route.fulfill({ status: 503 });
  });
  await page.route("**/api/portfolio", (route) =>
    route.fulfill({ status: 503 })
  );
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }))
  );
  // The page gives up after three retries.
  await expect.poll(() => failedRequests, { timeout: 15_000 }).toBe(4);

  await expect(portfolioPage.lastHoldingIcon).toBeVisible();
});

test("edit transaction form", async ({ portfolioPage }) => {
  await portfolioPage.openEditTransactionDialog();

  const { root, coinField, quantityField, priceField } =
    portfolioPage.transactionDialog;
  await expect(coinField).toBeDisabled();
  await expect(quantityField).toHaveValue("1");
  await expect(priceField).toHaveValue("60000");
  await expect(root).toHaveScreenshot("edit-transaction-dialog.png");
});

test("edit transaction accepts a quantity with a leading zero", async ({
  page,
  portfolioPage,
}) => {
  await portfolioPage.openEditTransactionDialog();

  const saved = page.waitForRequest("**/api/transaction/1");
  await portfolioPage.transactionDialog.saveQuantity("011");

  expect((await saved).postDataJSON()).toMatchObject({ amount: "011" });
});

test.describe("with a long quantity", () => {
  test.use({
    responses: {
      "/transaction": {
        data: TRANSACTIONS.map((transaction) =>
          transaction.id === 1
            ? { ...transaction, amount: LONG_QUANTITY, pricePerCoin: "0.003" }
            : transaction
        ),
      },
    },
  });

  test("edit transaction saves a changed time", async ({
    page,
    portfolioPage,
  }) => {
    await portfolioPage.openEditTransactionDialog();

    const saved = page.waitForRequest("**/api/transaction/1");
    await portfolioPage.transactionDialog.saveTime("10:00");

    expect((await saved).postDataJSON()).toMatchObject({
      amount: LONG_QUANTITY,
      date: "2025-10-01T10:00:00.000Z",
    });
  });
});

test("remove transaction confirmation", async ({ portfolioPage }) => {
  await portfolioPage.openRemoveTransactionDialog();

  await expect(portfolioPage.removeDialog).toHaveScreenshot(
    "remove-transaction-dialog.png"
  );
});

test("remove transaction dialog keeps its transaction when the list changes", async ({
  page,
  portfolioPage,
}) => {
  await portfolioPage.openRemoveTransactionDialog();
  await expect(portfolioPage.removeDialog).toContainText("BTC purchase");

  await page.route("**/api/transaction?*", (route) =>
    route.fulfill({ json: { data: TRANSACTIONS.slice(1) } })
  );
  const refreshed = page.waitForResponse("**/api/transaction?*");
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }))
  );
  await refreshed;

  await expect(portfolioPage.transactionRows).toHaveCount(3);
  await expect(portfolioPage.removeDialog).toContainText("BTC purchase");
});
