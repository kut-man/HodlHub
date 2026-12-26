import type { Page } from "@playwright/test";
import { NOW } from "./mock-data";

/** Removes everything that could make two screenshots of the same view differ. */
export async function stabilizePage(page: Page) {
  await page.clock.setFixedTime(NOW);

  await page.addInitScript(() => {
    // Loading placeholders in the sidebar get a random width.
    Math.random = () => 0.5;

    // Freezing animations only for the screenshot is too late: text drawn
    // during a zoom stays slightly blurred.
    const styleSheet = new CSSStyleSheet();
    styleSheet.replaceSync(
      "*, ::before, ::after { animation: none !important; transition: none !important; }"
    );
    document.adoptedStyleSheets.push(styleSheet);
  });
}
