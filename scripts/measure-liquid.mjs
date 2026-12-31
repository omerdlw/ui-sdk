/* global document, requestAnimationFrame */
import { chromium } from "playwright";
import { createServer } from "vite";

/** Frame times with glass and without, in a window on the real screen. */
const SECONDS = 4;
const LATE = 17;

const server = await createServer({
  configFile: "playground/vite.config.ts",
  logLevel: "warn",
  server: { port: 0 },
});
await server.listen();
const [address] = server.resolvedUrls.local;
const browser = await chromium.launch({
  channel: "chrome",
  headless: false,
});
const context = await browser.newContext({
  deviceScaleFactor: 2,
  viewport: { height: 860, width: 1280 },
});
const page = await context.newPage();

const record = () =>
  page.evaluate(
    (time) =>
      new Promise((done) => {
        const gaps = [];
        const start = performance.now();
        let before = start;
        const step = (now) => {
          if (now > before) gaps.push(now - before);
          before = now;
          if (now - start < time) requestAnimationFrame(step);
          else done(gaps);
        };
        requestAnimationFrame(step);
      }),
    SECONDS * 1000,
  );

const until = async (over, act) => {
  while (!over.now) await act();
};

/** Holds the middle of `part` and takes it to and fro. */
const sway = async (over, part) => {
  const box = await page.locator(part).first().boundingBox();
  const middle = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(...middle);
  await page.mouse.down();
  let step = 0;
  await until(over, async () => {
    step += 1;
    await page.mouse.move(middle[0] + 60 * Math.sin(step / 8), middle[1]);
    await page.waitForTimeout(12);
  });
  await page.mouse.up();
};

const acts = {
  scroll: async (over) => {
    let down = 0;
    await until(over, async () => {
      down += 1;
      await page.mouse.wheel(0, down % 60 < 30 ? 40 : -40);
      await page.waitForTimeout(12);
    });
  },
  press: async (over) => {
    const box = await page.locator('[data-part="button"]').nth(6).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await until(over, async () => {
      await page.mouse.down();
      await page.waitForTimeout(180);
      await page.mouse.up();
      await page.waitForTimeout(180);
    });
  },
  drag: (over) => sway(over, '[data-part="slider-thumb"]'),
  /** Its drop is the one lens that splits colours. */
  slide: (over) => sway(over, '[data-part="segmented-segment"]'),
  moving: () => Promise.resolve(),
};

const at = (sorted, share) =>
  sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))];

try {
  await page.goto(`${address}bench/`);
  const renderer = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl");
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "unknown";
  });
  if (/swiftshader|software|unknown/i.test(renderer))
    throw new Error(`No real GPU to measure on: ${renderer}`);
  console.log(renderer);

  for (const [name, act] of Object.entries(acts))
    for (const glass of [false, true]) {
      const query = [glass && "liquid", name === "moving" && "moving"];
      await page.goto(`${address}bench/?${query.filter(Boolean).join("&")}`);
      if (name === "scroll" || name === "moving")
        await page.locator("#menu").click();
      await page.waitForTimeout(1200);
      const lenses = await page.evaluate(
        () => document.querySelectorAll('[style*="--_ui-glass-lens"]').length,
      );
      const over = { now: false };
      const [gaps] = await Promise.all([
        record().finally(() => {
          over.now = true;
        }),
        act(over),
      ]);
      const sorted = gaps.toSorted((a, b) => a - b);
      const late = gaps.filter((gap) => gap > LATE).length / gaps.length;
      console.log(
        [
          name.padEnd(7),
          (glass ? "glass" : "plain").padEnd(6),
          `lenses ${lenses}`.padEnd(10),
          `median ${at(sorted, 0.5).toFixed(1)}`,
          `p95 ${at(sorted, 0.95).toFixed(1)}`,
          `max ${sorted.at(-1).toFixed(1)}`,
          `late ${(late * 100).toFixed(1)}%`,
          `frames ${gaps.length}`,
        ].join("  "),
      );
    }
} finally {
  await browser.close();
  await server.close();
}
