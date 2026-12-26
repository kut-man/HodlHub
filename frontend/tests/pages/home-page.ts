import type { Locator, Page } from "@playwright/test";

export class HomePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly logInButton: Locator;
  readonly signUpButton: Locator;
  readonly authDialog: Locator;
  readonly createAccountButton: Locator;
  readonly fieldErrors: Locator;

  constructor(page: Page) {
    const header = page.getByRole("banner");

    this.page = page;
    this.heading = page.getByRole("heading", { level: 1 });
    this.logInButton = header.getByRole("button", { name: "Log In" });
    this.signUpButton = header.getByRole("button", { name: "Sign Up" });
    this.authDialog = page.getByRole("dialog");
    this.createAccountButton = this.authDialog.getByRole("button", {
      name: "Create Account",
    });
    this.fieldErrors = this.authDialog.getByRole("alert");
  }

  async goto() {
    await this.page.goto("/");
  }

  async openLogInDialog() {
    await this.logInButton.click();
  }

  async openSignUpDialog() {
    await this.signUpButton.click();
  }

  async submitSignUp() {
    await this.createAccountButton.click();
  }
}
