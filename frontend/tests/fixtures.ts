import { test as base } from "@playwright/test";
import { HomePage } from "./pages/home-page";
import { NotFoundPage } from "./pages/not-found-page";
import { PortfolioPage } from "./pages/portfolio-page";
import { mockApi, type MockResponses } from "./support/mock-api";
import { stabilizePage } from "./support/stabilize-page";

interface Fixtures {
  /** Replaces the default API responses: `test.use({ responses: { ... } })`. */
  responses: MockResponses;
  homePage: HomePage;
  notFoundPage: NotFoundPage;
  portfolioPage: PortfolioPage;
}

export const test = base.extend<Fixtures>({
  responses: [{}, { option: true }],

  page: async ({ page, baseURL, responses }, use) => {
    await stabilizePage(page);
    await mockApi(page, baseURL!, responses);
    await use(page);
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  notFoundPage: async ({ page }, use) => {
    await use(new NotFoundPage(page));
  },

  portfolioPage: async ({ page }, use) => {
    await use(new PortfolioPage(page));
  },
});

export { expect } from "@playwright/test";
