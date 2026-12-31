import { expect, test } from "vitest";

import { Check } from "../../src/system";
import { render } from "../support/render";

test("an icon follows the size and the colour of the text", () => {
  render(
    <p style={{ color: "rgb(255, 0, 0)", fontSize: 20 }}>
      <Check />
    </p>,
  );
  const icon = document.querySelector("svg")!;
  expect(icon.getBoundingClientRect().width).toBeCloseTo(23, 1);
  expect(getComputedStyle(icon).stroke).toBe("rgb(255, 0, 0)");
});
