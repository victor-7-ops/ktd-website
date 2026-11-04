import { defineConfig } from "@playwright/test";

const port = 3100;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./tests",
  use: { baseURL },
  webServer: {
    command: `npm run ${process.env.CI ? "start" : "dev"} -- --port ${port}`,
    url: baseURL,
    timeout: 120_000,
  },
});
