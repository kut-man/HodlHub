import { expect, test } from "./support/fixtures";
import { PORTFOLIO } from "./support/mock-data";

test.describe("with holdings", () => {
  test.beforeEach(async ({ portfolioPage }) => {
    await portfolioPage.gotoLoaded();
  });

  test("dashboard", async ({ page }) => {
    await expect(page).toHaveScreenshot("portfolio.png", { fullPage: true });
  });

  test("hidden balances", async ({ page }) => {
    await page.getByRole("button", { name: "Hide balances" }).click();

    await expect(
      page.getByRole("button", { name: "Show balances" })
    ).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-hidden-balances.png", {
      fullPage: true,
    });
  });

  test("toggled sidebar", async ({ page, portfolioPage }) => {
    await portfolioPage.sidebarToggle.click();

    await expect(page).toHaveScreenshot("portfolio-toggled-sidebar.png");
  });

  test("actions menu", async ({ page, portfolioPage }) => {
    await portfolioPage.openActionsMenu();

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

    await expect(page.getByText("No transactions yet")).toBeVisible();
    await expect(page).toHaveScreenshot("portfolio-empty.png");
  });
});

test.describe("without portfolios", () => {
  test.use({ responses: { "/portfolio": { data: [] } } });

  test("first portfolio prompt", async ({ page, portfolioPage }) => {
    await portfolioPage.goto();

    await expect(page.getByText("Create your first portfolio")).toBeVisible();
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

test.describe("when loading fails", () => {
  test.use({ responses: { "/portfolio": { status: 500 } } });

  test("error message", async ({ page, portfolioPage }) => {
    await portfolioPage.goto();

    // The app retries for about seven seconds before it gives up.
    await expect(page.getByText("Couldn't load your portfolios")).toBeVisible({
      timeout: 15_000,
    });
    await expect(page).toHaveScreenshot("portfolio-error.png");
  });
});
