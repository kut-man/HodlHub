import type { Locator, Page } from "@playwright/test";

export class TransactionDialog {
  readonly root: Locator;
  readonly coinField: Locator;
  readonly quantityField: Locator;
  readonly priceField: Locator;
  readonly totalField: Locator;
  readonly dateButton: Locator;
  readonly timeField: Locator;
  readonly submitButton: Locator;
  readonly saveButton: Locator;
  readonly futureTimeError: Locator;
  readonly coinOptions: Locator;
  readonly calendar: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("dialog", {
      name: /^(Add|Edit) Transaction$/,
    });
    this.coinField = this.root.getByLabel("Asset");
    this.quantityField = this.root.getByLabel("Quantity");
    this.priceField = this.root.getByLabel(/^Price Per Coin/);
    this.totalField = this.root.getByLabel(/^Total/);
    this.dateButton = this.root.getByRole("button", { name: /^Date/ });
    this.timeField = this.root.getByLabel("Time");
    this.submitButton = this.root.getByRole("button", {
      name: "Add Buy Transaction",
    });
    this.saveButton = this.root.getByRole("button", { name: "Save Changes" });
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

  async saveQuantity(quantity: string) {
    await this.quantityField.fill(quantity);
    await this.saveButton.click();
  }

  /** Passes through the quantity first, as someone using the Tab key would. */
  async saveTime(time: string) {
    await this.quantityField.focus();
    await this.quantityField.blur();
    await this.timeField.fill(time);
    await this.saveButton.click();
  }

  async submit({ quantity, time }: { quantity: string; time: string }) {
    await this.quantityField.fill(quantity);
    await this.timeField.fill(time);
    await this.submitButton.click();
  }
}
