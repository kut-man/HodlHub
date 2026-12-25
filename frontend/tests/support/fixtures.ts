import { test as base } from "@playwright/test";
import { disableMotion } from "./disable-motion";
import { mockApi, type MockResponses } from "./mock-api";
import { NOW } from "./mock-data";
import { PortfolioPage } from "./portfolio-page";

interface Fixtures {
  /** Replaces the default API responses: `test.use({ responses: { ... } })`. */
  responses: MockResponses;
  portfolioPage: PortfolioPage;
}

export const test = base.extend<Fixtures>({
  responses: [{}, { option: true }],

  page: async ({ page, baseURL, responses }, use) => {
    await page.clock.setFixedTime(NOW);
    await disableMotion(page);
    await mockApi(page, baseURL!, responses);
    await use(page);
  },

  portfolioPage: async ({ page }, use) => {
    await use(new PortfolioPage(page));
  },
});

export { expect } from "@playwright/test";
