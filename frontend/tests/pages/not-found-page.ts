import type { Locator, Page } from "@playwright/test";

export class NotFoundPage {
  readonly page: Page;
  readonly message: Locator;

  constructor(page: Page) {
    this.page = page;
    this.message = page.getByText("Page not found");
  }

  async goto() {
    await this.page.goto("/missing");
  }
}
