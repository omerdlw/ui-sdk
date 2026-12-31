import { Button, Tooltip, type TooltipProps } from "@omerdlw/ui-sdk";
import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

const Tip = ({ children, ...props }: Partial<TooltipProps>) => (
  <div style={{ display: "flex", gap: 40, padding: 120 }}>
    <Tooltip content="Saves the page" delay={0} {...props}>
      {children ?? <Button>Save</Button>}
    </Tooltip>
    <p>Elsewhere</p>
  </div>
);
const save = () => page.getByRole("button", { name: "Save" });
const elsewhere = () => page.getByText("Elsewhere");
const opened = () => expect.poll(() => find("tooltip")).not.toBeNull();
const closed = () => expect.poll(() => find("tooltip")).toBeNull();
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("the pointer opens it, it describes the button, and leaving closes it", async () => {
  render(<Tip />);
  expect(find("tooltip")).toBeNull();
  await save().hover();
  await opened();
  await expect.element(save()).toHaveAccessibleDescription("Saves the page");
  await elsewhere().hover();
  await closed();
  expect(get("button").hasAttribute("aria-describedby")).toBe(false);
});

test("it waits for the pointer to rest", async () => {
  render(<Tip delay={400} />);
  await wait(350);
  await save().hover();
  await wait(150);
  expect(find("tooltip")).toBeNull();
  await opened();
  await elsewhere().hover();
  await closed();
});

test("the keyboard opens it at once; Escape and a press close it", async () => {
  render(<Tip delay={5000} />);
  await elsewhere().hover();
  await userEvent.keyboard("{Shift}");
  get("button").focus();
  await opened();
  await userEvent.keyboard("{Escape}");
  await closed();
  expect(document.activeElement).toBe(get("button"));
  get("button").blur();
  await userEvent.keyboard("{Shift}");
  get("button").focus();
  await opened();
  await save().click();
  await closed();
  await wait(50);
  expect(find("tooltip")).toBeNull();
});

test("the pointer can cross onto it and stay", async () => {
  render(<Tip />);
  await save().hover();
  await opened();
  await page.getByRole("tooltip").hover();
  await wait(300);
  expect(find("tooltip")).not.toBeNull();
  await elsewhere().hover();
  await closed();
});

test("it stands on the side asked for, in the middle, and turns when out of room", async () => {
  const at = (side: "left" | "right" | "top") => (
    <Tip key={side} motion={false} side={side} />
  );
  const rects = () => ({
    button: get("button").getBoundingClientRect(),
    tip: get("tooltip").getBoundingClientRect(),
  });
  render(at("top"));
  await save().hover();
  await opened();
  await expect.poll(() => get("tooltip").dataset.side).toBe("top");
  const { button, tip } = rects();
  expect(button.top - tip.bottom).toBeCloseTo(6, 0);
  expect(tip.left + tip.width / 2).toBeCloseTo(
    button.left + button.width / 2,
    0,
  );
  await elsewhere().hover();

  render(at("right"));
  await save().hover();
  await opened();
  await expect
    .poll(() => rects().tip.left - rects().button.right)
    .toBeCloseTo(6, 0);

  render(
    <Tooltip
      content="Saves the whole page"
      delay={0}
      motion={false}
      side="left"
    >
      <Button>Save</Button>
    </Tooltip>,
  );
  await save().hover();
  await expect.poll(() => find("tooltip")?.dataset.side).toBe("right");
});

test("the child keeps its own ref, handlers and description", async () => {
  const ref = createRef<HTMLButtonElement>();
  const onPointerEnter = vi.fn();
  render(
    <>
      <Tip>
        <Button
          aria-describedby="more"
          onPointerEnter={onPointerEnter}
          ref={ref}
        >
          Save
        </Button>
      </Tip>
      <p id="more">More</p>
    </>,
  );
  await save().hover();
  await opened();
  expect(ref.current).toBe(get("button"));
  expect(onPointerEnter).toHaveBeenCalled();
  await expect
    .element(save())
    .toHaveAccessibleDescription("More Saves the page");
});

test("without content it is only its child", async () => {
  render(<Tip content="" />);
  await save().hover();
  await wait(100);
  expect(find("tooltip")).toBeNull();
});
