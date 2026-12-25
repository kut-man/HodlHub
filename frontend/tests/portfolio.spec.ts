import { expect, test } from "./fixtures";
import { PORTFOLIO } from "./support/mock-data";

test("portfolio", async ({ page, portfolioPage }) => {
  await portfolioPage.goto();

  await expect(portfolioPage.lastHoldingIcon).toBeVisible();
  await expect(portfolioPage.historyChartLabel).toBeVisible();
  await expect(page).toHaveScreenshot("portfolio.png", { fullPage: true });
});

test("transaction dialog", async ({ portfolioPage }) => {
  await portfolioPage.goto();
  await portfolioPage.openTransactionDialog();

  await expect(portfolioPage.coinField).toHaveValue("Bitcoin (BTC)");
  await expect(portfolioPage.transactionDialog).toHaveScreenshot(
    "transaction-dialog.png"
  );
});

test.describe("without holdings", () => {
  test.use({
    responses: {
      "/portfolio/1": { data: { ...PORTFOLIO, totalAmount: 0, holdings: [] } },
    },
  });

  test("empty portfolio", async ({ page, portfolioPage }) => {
    await portfolioPage.goto();

    await expect(portfolioPage.emptyMessage).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-empty.png");
  });
});
