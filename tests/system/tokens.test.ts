import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { cn, SIZES } from "../../src/system";

const css = readFileSync("src/styles.css", "utf8");
const tokens = [...css.matchAll(/^\s*--([a-z]+)-([a-z-]+):/gm)].map(
  ([, family, name]) => ({ family, name }),
);

test("every token carries the SDK's prefix, so it cannot meet an app's own", () => {
  const bare = tokens.filter(({ name }) => !name.startsWith("ui-"));
  expect(tokens.length).toBeGreaterThan(0);
  expect(bare).toEqual([]);
});

test("height, radius and text share one scale", () => {
  const steps = SIZES.map((size) => `ui-${size}`);
  for (const scale of ["radius", "spacing", "text"]) {
    const names = tokens
      .filter(({ family, name }) => family === scale && !name.includes("--"))
      .map(({ name }) => name);
    expect(names, scale).toEqual(steps);
  }
});

test("a later token class replaces an earlier one of its kind", () => {
  expect(cn("rounded-ui-md", "rounded-none")).toBe("rounded-none");
  expect(cn("h-ui-md", "h-8")).toBe("h-8");
  expect(cn("text-ui-md text-ui-foreground", "text-ui-xs")).toBe(
    "text-ui-foreground text-ui-xs",
  );
});
