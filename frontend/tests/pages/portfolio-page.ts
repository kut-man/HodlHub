import type { Locator, Page } from "@playwright/test";

export class PortfolioPage {
  readonly page: Page;
  readonly lastHoldingIcon: Locator;
  readonly historyChartLabel: Locator;
  readonly emptyMessage: Locator;
  readonly addTransactionButton: Locator;
  readonly transactionDialog: Locator;
  readonly coinField: Locator;

  constructor(page: Page) {
    this.page = page;
    this.lastHoldingIcon = page
      .getByRole("row")
      .getByRole("img", { name: "Solana icon" });
    this.historyChartLabel = page.getByText("$100K");
    this.emptyMessage = page.getByText("No transactions yet");
    this.addTransactionButton = page.getByRole("button", {
      name: "Add Transaction",
    });
    this.transactionDialog = page.getByRole("dialog", {
      name: "Add Transaction",
    });
    this.coinField = this.transactionDialog.getByLabel("Asset");
  }

  async goto() {
    await this.page.goto("/portfolio");
  }

  async openTransactionDialog() {
    await this.addTransactionButton.click();
  }
}
