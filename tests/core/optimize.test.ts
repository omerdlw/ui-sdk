import { afterEach, expect, test, vi } from "vitest";

import { IMAGE_DEFAULTS, optimize, serverOf } from "../../src/core/optimize";

afterEach(() => vi.unstubAllEnvs());

const widthsOf = (srcSet = "") =>
  Array.from(srcSet.matchAll(/ (\d+)w/g), (match) => Number(match[1]));

test("a fixed width asks for one and two pixels per point", () => {
  expect(optimize({ src: "/a b.png", width: 100 }, IMAGE_DEFAULTS)).toEqual({
    src: "/_image?url=%2Fa%20b.png&w=256&q=75",
    srcSet:
      "/_image?url=%2Fa%20b.png&w=128&q=75 1x, /_image?url=%2Fa%20b.png&w=256&q=75 2x",
  });
});

test("a fluid one lists the widths its share of the screen can need", () => {
  const wide = optimize({ src: "/a.png" }, IMAGE_DEFAULTS);
  expect(wide.sizes).toBe("100vw");
  expect(widthsOf(wide.srcSet)).toEqual([...IMAGE_DEFAULTS.deviceSizes]);
  const third = optimize(
    { sizes: "(min-width: 900px) 33vw, 100vw", src: "/a.png" },
    IMAGE_DEFAULTS,
  );
  expect(widthsOf(third.srcSet)[0]).toBe(256);
  const small = optimize({ sizes: "96px", src: "/a.png" }, IMAGE_DEFAULTS);
  expect(widthsOf(small.srcSet)[0]).toBe(32);
  const measured = optimize(
    { sizes: "auto, 100vw", src: "/a.png" },
    IMAGE_DEFAULTS,
  );
  expect(widthsOf(measured.srcSet)[0]).toBe(32);
});

test("drawings, GIFs and pictures in the page stay as they are", () => {
  for (const src of ["/a.svg?v=2", "/a.GIF", "data:image/png;base64,AA"])
    expect(optimize({ src }, IMAGE_DEFAULTS)).toEqual({ src });
});

test("Next answers at its own address, with what next.config says", () => {
  expect(serverOf("next").path).toBe("/_next/image");
  vi.stubGlobal("process", {
    env: {
      __NEXT_IMAGE_OPTS: { path: "/docs/_next/image", qualities: [50, 90] },
    },
  });
  expect(
    optimize({ quality: 80, src: "/a.png", width: 32 }, serverOf("next")).src,
  ).toBe("/docs/_next/image?url=%2Fa.png&w=64&q=90");
  vi.unstubAllGlobals();
});
