import type { Locator, Page } from "@playwright/test";

export class PortfolioDialog {
  readonly page: Page;
  readonly root: Locator;
  readonly nameField: Locator;
  readonly changeIconButton: Locator;
  readonly applyIconButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.getByRole("dialog");
    this.nameField = this.root.getByLabel("Portfolio Name");
    this.changeIconButton = this.root.getByRole("button", {
      name: "Change",
      exact: true,
    });
    this.applyIconButton = this.root.getByRole("button", {
      name: "Apply Icon",
    });
  }

  async openIconPicker() {
    await this.changeIconButton.click();
    // The preview follows the mouse, so move it off the icons.
    await this.page.mouse.move(0, 0);
  }
}
