import { expect, type Locator, type Page } from "@playwright/test";

export class PortfolioPage {
  readonly page: Page;
  readonly dialog: Locator;
  readonly sidebarToggle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.getByRole("dialog");
    this.sidebarToggle = page
      .getByRole("main")
      .getByRole("button", { name: "Toggle Sidebar" });
  }

  async goto() {
    await this.page.goto("/portfolio");
  }

  /** Opens the page and waits for the parts that load last. */
  async gotoLoaded() {
    await this.goto();
    await expect(
      this.page.getByRole("row").getByRole("img", { name: "Solana icon" })
    ).toBeVisible();
    await expect(this.page.getByText("$100K")).toBeVisible();
  }

  async openTransactionDialog() {
    await this.page.getByRole("button", { name: "Add Transaction" }).click();
    await expect(this.dialog.getByLabel("Asset")).toHaveValue("Bitcoin (BTC)");
  }

  async openActionsMenu() {
    await this.page.getByRole("button", { name: "Portfolio actions" }).click();
    await expect(this.page.getByRole("menu")).toBeVisible();
  }

  async chooseAction(name: string) {
    await this.openActionsMenu();
    await this.page.getByRole("menuitem", { name }).click();
  }
}
