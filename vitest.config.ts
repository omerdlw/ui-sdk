import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

import { sdk } from "./playground/vite.config.ts";

/** macOS 27 keeps Playwright's Firefox out of the user's own Firefox folder (microsoft/playwright#42768). */
const firefoxHome = mkdtempSync(join(tmpdir(), "ui-firefox-"));
const firefox = playwright({
  launchOptions: {
    env: { ...process.env, CFFIXED_USER_HOME: firefoxHome },
  },
});

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/**/*.test.ts"],
        },
      },
      {
        plugins: [react(), tailwindcss()],
        resolve: { alias: sdk("src") },
        test: {
          name: "browser",
          include: ["tests/**/*.browser.tsx"],
          setupFiles: ["tests/support/setup.ts"],
          /** Most wait for an animation, which takes longer on a slow machine. */
          expect: { poll: { timeout: 5000 } },
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(),
            instances: [
              { browser: "chromium" },
              { browser: "webkit" },
              { browser: "firefox", provider: firefox },
            ],
          },
        },
      },
    ],
  },
});
