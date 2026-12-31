import { expect, test } from "vitest";

import {
  attributesOf,
  choice,
  element,
  text,
  toggle,
} from "../../playground/site/demo/controls";

test("only what differs from the default is written", () => {
  const controls = {
    size: choice(["sm", "md"], "md"),
    label: text("Name"),
    loading: toggle(),
    arrows: toggle(true, true),
  };
  expect(
    attributesOf(controls, {
      size: "md",
      label: 'A "B"',
      loading: true,
      arrows: false,
    }),
  ).toEqual(['label={"A \\"B\\""}', "loading", "arrows={false}"]);
});

test("a long element takes a line per prop", () => {
  expect(element("Button", ["loading"], "Save")).toBe(
    "<Button loading>Save</Button>",
  );
  expect(element("Input", ["a".repeat(40), "b".repeat(40)])).toBe(
    `<Input\n  ${"a".repeat(40)}\n  ${"b".repeat(40)}\n/>`,
  );
});
