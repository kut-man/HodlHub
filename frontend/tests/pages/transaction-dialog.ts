import type { Locator, Page } from "@playwright/test";

export class TransactionDialog {
  readonly root: Locator;
  readonly coinField: Locator;
  readonly quantityField: Locator;
  readonly dateButton: Locator;
  readonly timeField: Locator;
  readonly submitButton: Locator;
  readonly sellTab: Locator;
  readonly sellButton: Locator;
  readonly futureTimeError: Locator;
  readonly notEnoughCoinsError: Locator;
  readonly coinOptions: Locator;
  readonly calendar: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("dialog", { name: "Add Transaction" });
    this.coinField = this.root.getByLabel("Asset");
    this.quantityField = this.root.getByLabel("Quantity");
    this.dateButton = this.root.getByRole("button", { name: /^Date/ });
    this.timeField = this.root.getByLabel("Time");
    this.submitButton = this.root.getByRole("button", {
      name: "Add Buy Transaction",
    });
    this.sellTab = this.root.getByRole("tab", { name: "Sell" });
    this.sellButton = this.root.getByRole("button", {
      name: "Add Sell Transaction",
    });
    this.notEnoughCoinsError = this.root.getByText("Not enough BTC");
    this.futureTimeError = this.root.getByText("Can't be in the future");
    this.coinOptions = page.getByRole("option");
    this.calendar = page.getByRole("grid");
  }

  async openCoinList() {
    await this.coinField.click();
  }

  async openCalendar() {
    await this.dateButton.click();
  }

  async sell(quantity: string) {
    await this.sellTab.click();
    await this.quantityField.fill(quantity);
    await this.sellButton.click();
  }

  async submit({ quantity, time }: { quantity: string; time: string }) {
    await this.quantityField.fill(quantity);
    await this.timeField.fill(time);
    await this.submitButton.click();
  }
}
