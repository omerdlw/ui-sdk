import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";

import { useRepeat } from "../../src/core";
import { pointer, render, unmount } from "../support/render";

const Button = ({ act }: { act: () => void }) => (
  <button {...useRepeat(act)}>Go</button>
);
const button = () => document.querySelector("button")!;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("a click acts once, by pointer or without", async () => {
  const act = vi.fn();
  render(<Button act={act} />);
  await page.getByRole("button").click();
  expect(act).toHaveBeenCalledTimes(1);
  button().click();
  expect(act).toHaveBeenCalledTimes(2);
});

test("a hold goes on until it is let go, and its click adds nothing", async () => {
  const act = vi.fn();
  render(<Button act={act} />);
  button().dispatchEvent(pointer("pointerdown", 0, 0));
  await expect.poll(() => act.mock.calls.length).toBeGreaterThan(2);
  button().dispatchEvent(pointer("pointerup", 0, 0, 0));
  const { length } = act.mock.calls;
  button().click();
  await wait(150);
  expect(act).toHaveBeenCalledTimes(length);
  button().click();
  expect(act).toHaveBeenCalledTimes(length + 1);
});

test("a hold ends with the button", async () => {
  const act = vi.fn();
  render(<Button act={act} />);
  button().dispatchEvent(pointer("pointerdown", 0, 0));
  await expect.poll(() => act.mock.calls.length).toBeGreaterThan(0);
  unmount();
  const { length } = act.mock.calls;
  await wait(150);
  expect(act).toHaveBeenCalledTimes(length);
});
