import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4173", headless: true,
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {},
  },
  webServer: {
    command: "pnpm exec vite --host 127.0.0.1",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    env: {
      PORT: "4173", BASE_PATH: "/",
      SUPABASE_URL: "https://auth.qazaqtrip.test",
      // This is generated test-only configuration, not an account credential.
      SUPABASE_PUBLISHABLE_KEY: `sb_publishable_${Buffer.from("qazaqtrip-local-test").toString("hex")}`,
    },
  },
});
