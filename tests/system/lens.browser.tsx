import { Segmented, UIProvider } from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import { expect, test } from "vitest";

import { find, get, render } from "../support/render";

const node = (
  <Segmented
    aria-label="Plan"
    defaultValue="one"
    items={[
      { label: "One", value: "one" },
      { label: "Two", value: "two" },
    ]}
  />
);

const middleOf = (part: string) => {
  const { left, width } = get(part).getBoundingClientRect();
  return left + width / 2;
};

test("a drop lies where the thumb is, and only when there is glass", async () => {
  const draw = render(node);
  expect(find("segmented-lens")).toBeNull();
  draw(<UIProvider liquid={liquid}>{node}</UIProvider>);
  await expect.poll(() => find("segmented-lens")).not.toBeNull();
  for (const part of ["segmented-lens", "segmented-ink"]) {
    expect(get(part).style.left).toBe(get("segmented-thumb").style.left);
    /** It may reach past the thumb, by as much on either side. */
    expect(middleOf(part)).toBeCloseTo(middleOf("segmented-thumb"), 0);
    expect(get(part).getAttribute("aria-hidden")).toBe("true");
  }
});
