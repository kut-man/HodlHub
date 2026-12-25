import type { Locator, Page } from "@playwright/test";

export class HomePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly logInButton: Locator;
  readonly logInDialog: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { level: 1 });
    this.logInButton = page
      .getByRole("banner")
      .getByRole("button", { name: "Log In" });
    this.logInDialog = page.getByRole("dialog", { name: "Welcome back" });
  }

  async goto() {
    await this.page.goto("/");
  }

  async openLogInDialog() {
    await this.logInButton.click();
  }
}
