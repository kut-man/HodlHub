import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env.CI);
const baseURL = "http://localhost:4173";
const outDir = "node_modules/.visual-build";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",

  // Baselines come from the CI image. Other systems render text differently,
  // so local runs only check that every view can be reached.
  ignoreSnapshots: !isCI,
  updateSnapshots: "none",
  expect: {
    toHaveScreenshot: {
      pathTemplate: "{testDir}/screenshots/{projectName}/{arg}{ext}",
    },
  },

  use: {
    baseURL,
    locale: "en-US",
    timezoneId: "UTC",
    contextOptions: { reducedMotion: "reduce" },
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop-light",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 1024 },
      },
    },
    {
      name: "desktop-dark",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 1024 },
        colorScheme: "dark",
      },
    },
    { name: "mobile-light", use: devices["Pixel 7"] },
  ],

  webServer: {
    command: `npx vite build --outDir ${outDir} && npx vite preview --outDir ${outDir} --port 4173 --strictPort`,
    url: baseURL,
    env: {
      VITE_API_URL: `${baseURL}/api`,
      VITE_RECAPTCHA_SITE_KEY: "visual-tests",
    },
  },
});
