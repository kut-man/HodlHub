import type { Page } from "@playwright/test";

/**
 * Turns animations off before the page renders. Freezing them only for the
 * screenshot is too late: text drawn during a zoom stays slightly blurred.
 */
export async function disableMotion(page: Page) {
  await page.addInitScript(() => {
    const styleSheet = new CSSStyleSheet();
    styleSheet.replaceSync(
      "*, ::before, ::after { animation: none !important; transition: none !important; }"
    );
    document.adoptedStyleSheets.push(styleSheet);
  });
}
