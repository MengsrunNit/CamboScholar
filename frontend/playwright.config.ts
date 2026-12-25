import { defineConfig } from "@playwright/test";

// Runs against a production build: run `npm run build` first
export default defineConfig({
  testDir: "./e2e",
  forbidOnly: !!process.env.CI,
  use: { baseURL: "http://localhost:3100" },
  projects: [
    { name: "phone", use: { viewport: { width: 360, height: 740 } } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: [
    { command: "node e2e/fake-api.mjs", url: "http://localhost:8100", reuseExistingServer: false },
    {
      command: "npm run start -- --port 3100",
      url: "http://localhost:3100/en",
      reuseExistingServer: false,
      env: { API_URL: "http://localhost:8100" },
    },
  ],
});
