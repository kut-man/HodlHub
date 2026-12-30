import { expect, type Locator, type Page } from "@playwright/test";
import { PortfolioDialog } from "./portfolio-dialog";
import { TransactionDialog } from "./transaction-dialog";

export class PortfolioPage {
  readonly page: Page;
  readonly transactionDialog: TransactionDialog;
  readonly portfolioDialog: PortfolioDialog;
  readonly removeDialog: Locator;
  readonly sidebarToggle: Locator;
  readonly hideBalancesButton: Locator;
  readonly showBalancesButton: Locator;
  readonly addTransactionButton: Locator;
  readonly actionsButton: Locator;
  readonly actionsMenu: Locator;
  readonly editMenuItem: Locator;
  readonly removeMenuItem: Locator;
  readonly transactionsTab: Locator;
  readonly transactionRows: Locator;
  readonly transactionActionsButton: Locator;
  readonly editTransactionMenuItem: Locator;
  readonly removeTransactionMenuItem: Locator;
  readonly historyChartLabel: Locator;
  readonly lastHoldingIcon: Locator;
  readonly noTransactionsMessage: Locator;
  readonly noAssetsMessage: Locator;
  readonly noPortfoliosMessage: Locator;
  readonly loadErrorMessage: Locator;
  readonly outdatedAlert: Locator;
  readonly retryButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.transactionDialog = new TransactionDialog(page);
    this.portfolioDialog = new PortfolioDialog(page);
    this.removeDialog = page.getByRole("alertdialog");

    this.sidebarToggle = page
      .getByRole("main")
      .getByRole("button", { name: "Toggle Sidebar" });
    this.hideBalancesButton = page.getByRole("button", {
      name: "Hide balances",
    });
    this.showBalancesButton = page.getByRole("button", {
      name: "Show balances",
    });
    this.addTransactionButton = page.getByRole("button", {
      name: "Add Transaction",
    });

    this.actionsButton = page.getByRole("button", {
      name: "Portfolio actions",
    });
    this.actionsMenu = page.getByRole("menu");
    this.editMenuItem = this.actionsMenu.getByRole("menuitem", {
      name: "Edit Portfolio",
    });
    this.removeMenuItem = this.actionsMenu.getByRole("menuitem", {
      name: "Remove Portfolio",
    });

    this.transactionsTab = page.getByRole("tab", { name: "Transactions" });
    this.transactionRows = page.locator("tbody tr");
    this.transactionActionsButton = page.getByRole("button", {
      name: "Actions for BTC purchase from Oct 1, 2025",
    });
    this.editTransactionMenuItem = this.actionsMenu.getByRole("menuitem", {
      name: "Edit Transaction",
    });
    this.removeTransactionMenuItem = this.actionsMenu.getByRole("menuitem", {
      name: "Remove Transaction",
    });

    this.historyChartLabel = page.getByText("$100K");
    this.lastHoldingIcon = page
      .getByRole("row")
      .getByRole("img", { name: "Solana icon" });
    this.noTransactionsMessage = page.getByText("No transactions yet");
    this.noAssetsMessage = page.getByText("No assets right now");
    this.noPortfoliosMessage = page.getByText("Create your first portfolio");
    this.loadErrorMessage = page.getByText("Couldn't load your portfolios");
    this.outdatedAlert = page
      .getByRole("alert")
      .filter({ hasText: "These values are from" });
    this.retryButton = this.outdatedAlert.getByRole("button", {
      name: "Try Again",
    });
  }

  async goto() {
    await this.page.goto("/portfolio");
  }

  /** Opens the page and waits for the parts that load last. */
  async gotoLoaded() {
    await this.goto();
    await expect(this.lastHoldingIcon).toBeVisible();
    await expect(this.historyChartLabel).toBeVisible();
  }

  /** Refreshes the open page, and waits until the app has given up. */
  async failRefresh(message: string) {
    await this.page.route("**/api/portfolio/**", (route) =>
      route.fulfill({ status: 503, json: { message } })
    );
    await this.returnToTab();
    // The app retries for about seven seconds before it gives up.
    await this.outdatedAlert.waitFor({ timeout: 15_000 });
  }

  /** Answers for the open portfolio again, but not for the list. */
  async recoverDetails() {
    await this.page.unroute("**/api/portfolio/**");
    await this.returnToTab();
  }

  private async returnToTab() {
    await this.page.evaluate(() =>
      document.dispatchEvent(new Event("visibilitychange", { bubbles: true }))
    );
  }

  async toggleSidebar() {
    await this.sidebarToggle.click();
  }

  async hideBalances() {
    await this.hideBalancesButton.click();
  }

  async openActionsMenu() {
    await this.actionsButton.click();
  }

  async openEditDialog() {
    await this.openActionsMenu();
    await this.editMenuItem.click();
  }

  async openRemoveDialog() {
    await this.openActionsMenu();
    await this.removeMenuItem.click();
  }

  async openTransactions() {
    await this.transactionsTab.click();
  }

  /** Opens the dialog and waits for the coin list, which could change the price. */
  async openEditTransactionDialog() {
    await this.openTransactions();
    await this.transactionActionsButton.click();
    await this.editTransactionMenuItem.click();
    await expect(this.transactionDialog.coinField).toHaveValue("Bitcoin (BTC)");
  }

  async openRemoveTransactionDialog() {
    await this.openTransactions();
    await this.transactionActionsButton.click();
    await this.removeTransactionMenuItem.click();
  }

  /** Opens the dialog and waits for the default coin. */
  async openTransactionDialog() {
    await this.addTransactionButton.click();
    await expect(this.transactionDialog.coinField).toHaveValue("Bitcoin (BTC)");
  }
}
