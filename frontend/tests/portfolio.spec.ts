import { expect, test } from "./fixtures";
import { PORTFOLIO, SOLD_PORTFOLIO } from "./support/mock-data";

test.describe("with holdings", () => {
  test.beforeEach(async ({ portfolioPage }) => {
    await portfolioPage.gotoLoaded();
  });

  test("dashboard", async ({ page }) => {
    await expect(page).toHaveScreenshot("portfolio.png", { fullPage: true });
  });

  test("hidden balances", async ({ page, portfolioPage }) => {
    await portfolioPage.hideBalances();

    await expect(portfolioPage.showBalancesButton).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-hidden-balances.png", {
      fullPage: true,
    });
  });

  test("transactions", async ({ page, portfolioPage }) => {
    await portfolioPage.openTransactions();

    await expect(portfolioPage.transactionActionsButton).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-transactions.png", {
      fullPage: true,
    });
  });

  test("toggled sidebar", async ({ page, portfolioPage }) => {
    await portfolioPage.toggleSidebar();

    await expect(page).toHaveScreenshot("portfolio-toggled-sidebar.png");
  });

  test("actions menu", async ({ page, portfolioPage }) => {
    await portfolioPage.openActionsMenu();

    await expect(portfolioPage.actionsMenu).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-actions-menu.png");
  });
});

test.describe("without holdings", () => {
  test.use({
    responses: {
      "/portfolio/1": { data: { ...PORTFOLIO, totalAmount: 0, holdings: [] } },
    },
  });

  test("empty portfolio", async ({ page, portfolioPage }) => {
    await portfolioPage.goto();

    await expect(portfolioPage.noTransactionsMessage).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-empty.png");
  });
});

test.describe("with everything sold", () => {
  test.use({ responses: { "/portfolio/1": { data: SOLD_PORTFOLIO } } });

  test("sold holdings", async ({ page, portfolioPage }) => {
    await portfolioPage.gotoLoaded();

    await expect(portfolioPage.noAssetsMessage).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-sold.png", {
      fullPage: true,
    });
  });
});

test.describe("while transactions load", () => {
  test.use({ responses: { "/transaction": "pending" } });

  test("transactions skeleton", async ({ page, portfolioPage }) => {
    await portfolioPage.gotoLoaded();
    await portfolioPage.openTransactions();

    await expect(portfolioPage.transactionRows).toHaveCount(1);
    await expect(page).toHaveScreenshot("portfolio-transactions-loading.png", {
      fullPage: true,
    });
  });
});

test.describe("without portfolios", () => {
  test.use({ responses: { "/portfolio": { data: [] } } });

  test("first portfolio prompt", async ({ page, portfolioPage }) => {
    await portfolioPage.goto();

    await expect(portfolioPage.noPortfoliosMessage).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-list-empty.png");
  });
});

test.describe("while loading", () => {
  test.use({ responses: { "/portfolio": "pending" } });

  test("skeleton", async ({ page, portfolioPage }) => {
    await portfolioPage.goto();

    await expect(portfolioPage.sidebarToggle).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-loading.png");
  });
});

test.describe("when prices are unavailable", () => {
  test("open portfolio stays with a note", async ({ page, portfolioPage }) => {
    await portfolioPage.gotoLoaded();

    await portfolioPage.failRefresh(
      "Live prices are unavailable right now. Please try again in a moment."
    );

    await expect(portfolioPage.outdatedAlert).toContainText(
      "Live prices are unavailable right now."
    );
    await expect(portfolioPage.lastHoldingIcon).toBeVisible();
    await expect(portfolioPage.historyChartLabel).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-outdated.png");
  });
});

test.describe("after prices were unavailable", () => {
  test("note names the day of older values", async ({
    page,
    portfolioPage,
  }) => {
    await portfolioPage.gotoLoaded();
    await page.clock.setFixedTime(new Date("2026-01-16T08:00:00Z"));

    await portfolioPage.failRefresh("Live prices are unavailable right now.");

    await expect(portfolioPage.outdatedAlert).toContainText(
      "These values are from Jan 15, 12:00 PM"
    );
  });

  test("note goes away although the list still has an error", async ({
    page,
    portfolioPage,
  }) => {
    await portfolioPage.gotoLoaded();
    let failedLists = 0;
    await page.route("**/api/portfolio", (route) => {
      failedLists++;
      return route.fulfill({ status: 503 });
    });
    await portfolioPage.failRefresh("Live prices are unavailable right now.");
    await portfolioPage.retryButton.click();
    await expect.poll(() => failedLists, { timeout: 15_000 }).toBe(8);

    await portfolioPage.recoverDetails();

    await expect(portfolioPage.outdatedAlert).toBeHidden();
  });

  test("Try Again also refreshes the chart", async ({
    page,
    portfolioPage,
  }) => {
    await portfolioPage.gotoLoaded();
    await portfolioPage.failRefresh("Live prices are unavailable right now.");

    const chart = page.waitForRequest("**/api/portfolio/1/chart/1d");
    await portfolioPage.retryButton.click();

    await chart;
  });
});

test.describe("with only a coin without a price", () => {
  test.use({
    responses: {
      "/portfolio/1": {
        data: {
          ...PORTFOLIO,
          totalAmount: 0,
          holdings: [
            {
              ticker: "EOS",
              name: "EOS",
              quantity: 1_000,
              averagePurchasePrice: 5,
            },
          ],
        },
      },
    },
  });

  test("coin stays with its quantity", async ({ page, portfolioPage }) => {
    await portfolioPage.goto();

    const row = page.getByRole("row", { name: "EOS" });
    await expect(row).toContainText("1,000 EOS");
    await expect(row).toContainText("No price");
    await expect(page.getByText(/^Not included in your total/)).toContainText(
      "EOS"
    );
  });
});

test.describe("when loading fails", () => {
  test.use({ responses: { "/portfolio": { status: 500 } } });

  test("error message", async ({ page, portfolioPage }) => {
    await portfolioPage.goto();

    // The app retries for about seven seconds before it gives up.
    await expect(portfolioPage.loadErrorMessage).toBeVisible({
      timeout: 15_000,
    });
    await expect(page).toHaveScreenshot("portfolio-error.png");
  });
});
