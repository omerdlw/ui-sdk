import { expect, test } from "vitest";

import { button, defineTheme } from "../../src";
import { resolveComponent } from "../../src/system/theme/component";

const rootOf = (...themes: Parameters<typeof resolveComponent>[1][number][]) =>
  resolveComponent(button, themes).look.root({ size: "md" }, null);

test("without a theme a component has its default look and motion", () => {
  const { draw, look, motion } = resolveComponent(button, []);
  expect(look.root({}, null)).toContain("rounded-ui-md");
  expect(motion).toBe(button.motion);
  expect(draw).toBe(button.draw);
});

test("a theme changes a part and leaves the rest alone", () => {
  const root = rootOf(defineTheme(button, { look: { root: "rounded-none" } }));
  expect(root).toContain("rounded-none");
  expect(root).not.toContain("rounded-ui-md");
  expect(root).toContain("h-ui-md");
});

test("a later theme wins over an earlier one", () => {
  const root = rootOf(
    defineTheme(button, { look: { root: "rounded-none" } }),
    defineTheme(button, { look: { root: "rounded-ui-xs" } }),
  );
  expect(root).toContain("rounded-ui-xs");
  expect(root).not.toContain("rounded-none");
});

test("a theme can move the default variant for every layer", () => {
  const look = { root: { defaultVariants: { size: "lg" } } };
  const themed = resolveComponent(button, [defineTheme(button, { look })]);
  expect(themed.look.root({}, null)).toContain("h-ui-lg");
});

test("one use beats the product", () => {
  const theme = defineTheme(button, { look: { root: "rounded-none" } });
  const { look } = resolveComponent(button, [theme]);
  expect(look.root({}, "rounded-full")).toMatch(/rounded-full$/);
  expect(look.root({}, "rounded-full")).not.toContain("rounded-none");
});

test("reset starts a part from nothing", () => {
  const look = { root: { reset: true, base: "plain" } };
  expect(rootOf(defineTheme(button, { look }))).toBe("plain");
});

test("a theme for another component is ignored", () => {
  const other = { ...button, name: "other" };
  expect(rootOf(defineTheme(other, { look: { root: "rounded-none" } }))).toBe(
    rootOf(),
  );
});

test("names of parts, states and drawings are checked by the compiler", () => {
  defineTheme(button, {
    // @ts-expect-error a button has no "chevron" part
    look: { chevron: "size-4" },
    // @ts-expect-error a button has no "open" state
    motion: { root: { open: { scale: 2 } } },
    // @ts-expect-error a product cannot redraw the label
    draw: { label: () => null },
  });
  expect(button.states).toEqual(["loading"]);
});
