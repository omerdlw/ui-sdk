import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { chromium } from "playwright";
import { build, preview } from "vite";

/** Every file a product loads with the package itself. */
const reached = async (file, seen = new Map()) => {
  if (seen.has(file)) return seen;
  const source = await readFile(file, "utf8");
  seen.set(file, source);
  for (const [, next] of source.matchAll(/from\s*"(\.[^"]+)"/g))
    await reached(join(dirname(file), next), seen);
  return seen;
};
for (const [file, source] of await reached("dist/index.js"))
  assert.ok(!source.includes("liquid-glass"), `${file} loads the glass engine`);

const configFile = "playground/vite.config.ts";
const outDir = await mkdtemp(join(tmpdir(), "ui-package-"));
const options = {
  build: { emptyOutDir: true, outDir },
  configFile,
  logLevel: "warn",
};

await build({ ...options, mode: "package" });
const server = await preview({ ...options, preview: { port: 0 } });
const browser = await chromium.launch();

try {
  const page = await browser.newPage();
  const at = (path) => new URL(path, server.resolvedUrls.local[0]).href;
  const lookOf = (name) =>
    page
      .locator("main")
      .getByRole("button", { exact: true, name })
      .first()
      .evaluate((button) => {
        const { backgroundColor, borderRadius, color, height } =
          getComputedStyle(button);
        return { backgroundColor, borderRadius, color, height };
      });

  await page.goto(at("/components/button"));
  const dark = await lookOf("Save changes");
  await page.evaluate(() => localStorage.setItem("ui-scheme", "light"));
  await page.reload();
  const light = await lookOf("Save changes");
  await page.goto(at("/theming"));
  const themed = await lookOf("Request a demo");

  for (const look of [light, dark, themed]) {
    assert.notEqual(look.backgroundColor, "rgba(0, 0, 0, 0)");
    assert.notEqual(look.backgroundColor, look.color);
    assert.equal(look.height, "40px");
  }
  assert.notEqual(light.backgroundColor, dark.backgroundColor);
  assert.equal(light.borderRadius, "10px");
  assert.notEqual(themed.borderRadius, light.borderRadius);
  console.log("Package check passed: a production build of dist looks right.");
} finally {
  await browser.close();
  await server.close();
  await rm(outDir, { recursive: true });
}
