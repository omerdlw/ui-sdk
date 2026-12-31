import { useRef } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { type PopupOptions, usePopup } from "../../src/core";
import { render } from "../support/render";

function Box(props: PopupOptions) {
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const { open, popupId, popupProps, triggerProps } = usePopup({
    ...props,
    popup,
    trigger,
  });
  return (
    <>
      <button ref={trigger} {...triggerProps}>
        Open
      </button>
      <div hidden={!open} id={popupId} ref={popup} {...popupProps}>
        <button>Inside</button>
      </div>
      <button>After</button>
    </>
  );
}

const trigger = () => page.getByRole("button", { name: "Open" });

test("it opens, takes focus, and gives it back on Escape", async () => {
  const onKeyDown = vi.fn();
  render(
    <div onKeyDown={onKeyDown}>
      <Box />
    </div>,
  );
  await trigger().click();
  await expect.element(trigger()).toHaveAttribute("aria-expanded", "true");
  const popup = document.getElementById(
    trigger().element().getAttribute("aria-controls")!,
  );
  expect(document.activeElement).toBe(popup);
  await userEvent.keyboard("{Escape}");
  await expect.element(trigger()).toHaveFocus();
  await expect.element(trigger()).toHaveAttribute("aria-expanded", "false");
  expect(onKeyDown).not.toHaveBeenCalled();
});

test("focus that goes on closes it and is left alone", async () => {
  render(<Box defaultOpen />);
  document.querySelectorAll<HTMLElement>("button")[2].focus();
  await expect.element(trigger()).toHaveAttribute("aria-expanded", "false");
  await expect
    .element(page.getByRole("button", { name: "After" }))
    .toHaveFocus();
});

test("the app can hold it", async () => {
  const onOpenChange = vi.fn();
  render(<Box onOpenChange={onOpenChange} open={false} />);
  await trigger().click();
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
  await expect.element(trigger()).toHaveAttribute("aria-expanded", "false");
});
