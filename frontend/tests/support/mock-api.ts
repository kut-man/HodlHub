import type { Page, Route } from "@playwright/test";
import {
  COINS,
  PORTFOLIO,
  PORTFOLIO_HISTORY,
  PORTFOLIOS,
  TRANSACTIONS,
  USER,
} from "./mock-data";

/** `pending` never answers, which keeps the view in its loading state. */
type MockResponse = { data: unknown } | { status: number } | "pending";

export type MockResponses = Record<string, MockResponse>;

const DEFAULT_RESPONSES: MockResponses = {
  "/user": { data: USER },
  "/coin": { data: COINS },
  "/portfolio": { data: PORTFOLIOS },
  "/portfolio/1": { data: PORTFOLIO },
  "/portfolio/1/chart/1d": { data: PORTFOLIO_HISTORY },
  "/transaction": { data: TRANSACTIONS },
};

const AVATAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1" fill="#8b5cf6"/></svg>`;

function fulfillApiRequest(route: Route, response?: MockResponse) {
  if (response === "pending") return;
  if (!response) return route.fulfill({ status: 501 });
  if ("status" in response) return route.fulfill(response);
  return route.fulfill({ json: response });
}

/** Answers API calls with fixed data and keeps the page off the network. */
export async function mockApi(
  page: Page,
  baseURL: string,
  overrides: MockResponses
) {
  const responses = { ...DEFAULT_RESPONSES, ...overrides };

  await page.route("**/*", async (route) => {
    const request = route.request();
    const { origin, pathname } = new URL(request.url());

    if (origin !== baseURL) {
      return request.resourceType() === "image"
        ? route.fulfill({ contentType: "image/svg+xml", body: AVATAR_SVG })
        : route.abort();
    }
    if (!pathname.startsWith("/api/")) return route.continue();

    // Charts measure their labels only once, so the font has to load first.
    await page.evaluate(() => document.fonts.load("1em 'Inter Variable'"));
    return fulfillApiRequest(route, responses[pathname.slice("/api".length)]);
  });
}
