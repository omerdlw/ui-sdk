import { Progress, type ProgressProps } from "@omerdlw/ui-sdk";
import { expect, test } from "vitest";
import { page } from "vitest/browser";

import { get, render } from "../support/render";

const Upload = (props: Partial<ProgressProps>) => (
  <Progress aria-label="Upload" value={0} {...props} />
);
const upload = () => page.getByRole("progressbar", { name: "Upload" });
const share = () =>
  get("progress-fill").getBoundingClientRect().width /
  get("progress").getBoundingClientRect().width;

test("the bar starts in place and travels to a new value", async () => {
  const draw = render(<Upload value={20} />);
  expect(share()).toBeCloseTo(0.2, 2);
  draw(<Upload value={80} />);
  await expect.poll(share, { interval: 5 }).toBeGreaterThan(0.25);
  await expect.poll(share).toBeCloseTo(0.8, 2);
  await expect.element(upload()).toHaveAttribute("aria-valuenow", "80");
});

test("it stays inside its ends and can count anything", async () => {
  render(
    <Upload
      format={(value, max) => `${value} of ${max} files`}
      max={8}
      value={12}
    />,
  );
  await expect.element(upload()).toHaveAttribute("aria-valuenow", "8");
  expect(share()).toBeCloseTo(1, 2);
  expect(get("progress").dataset.complete).toBe("");
});

test("without a value it waits, and calmly when motion is off", async () => {
  const draw = render(<Upload value={null} />);
  await expect.element(upload()).not.toHaveAttribute("aria-valuenow");
  const animation = () => getComputedStyle(get("progress-fill")).animationName;
  expect(animation()).toBe("ui-sweep");
  draw(<Upload motion={false} value={null} />);
  expect(animation()).toBe("pulse");
  expect(share()).toBeCloseTo(1, 2);
});

test("a ring draws the same share of its circle", async () => {
  render(<Upload shape="ring" value={25} />);
  await expect.element(upload()).toBeVisible();
  const dashes = getComputedStyle(get("progress-fill")).strokeDasharray;
  expect(Number.parseFloat(dashes)).toBeCloseTo(0.25, 2);
});
