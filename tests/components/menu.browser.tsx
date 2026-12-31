import { isOverlayOpen } from "@omerdlw/core/hooks";
import { RouterProvider } from "@omerdlw/core/router";
import {
  Button,
  ContextMenu,
  type ContextMenuProps,
  Dialog,
  Menu,
  type MenuProps,
} from "@omerdlw/ui-sdk";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

const onEdit = vi.fn();
const onDelete = vi.fn();
const ITEMS: MenuProps["items"] = [
  { icon: <i>e</i>, label: "Edit", onSelect: onEdit, shortcut: "⌘E" },
  { disabled: true, label: "Move" },
  { href: "#docs", label: "Read" },
  "divider",
  { danger: true, label: "Delete", onSelect: onDelete },
];
const router = {
  back: vi.fn(),
  prefetch: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
};
const Actions = (props: Partial<MenuProps>) => (
  <RouterProvider link={(link) => <a {...link} />} pathname="/" router={router}>
    <Menu items={ITEMS} {...props}>
      <Button>Actions</Button>
    </Menu>
  </RouterProvider>
);
const trigger = () => page.getByRole("button", { name: "Actions" });
const item = (name: RegExp) => page.getByRole("menuitem", { name });
const gone = () => expect.poll(() => find("menu")).toBeNull();

test("a click opens it with nothing chosen, a click chooses", async () => {
  onEdit.mockClear();
  render(<Actions />);
  await trigger().click();
  await expect
    .element(page.getByRole("menu", { name: "Actions" }))
    .toHaveFocus();
  expect(document.querySelectorAll('[role="separator"]')).toHaveLength(1);
  await item(/Edit/).click();
  expect(onEdit).toHaveBeenCalledTimes(1);
  await gone();
  await expect.element(trigger()).toHaveFocus();
});

test("the keys open it at an end, go round past the disabled, and find by letter", async () => {
  onDelete.mockClear();
  render(<Actions />);
  trigger().element().focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(item(/Edit/)).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(item(/Read/)).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  await expect.element(item(/Edit/)).toHaveFocus();
  await userEvent.keyboard("d");
  await expect.element(item(/Delete/)).toHaveFocus();
  expect(item(/Delete/).element().dataset.danger).toBe("");
  await userEvent.keyboard("{Enter}");
  await gone();
  expect(onDelete).toHaveBeenCalledTimes(1);
  await userEvent.keyboard("{ArrowUp}");
  await expect.element(item(/Delete/)).toHaveFocus();
});

test("with no rows the button is only a button", async () => {
  const added = vi.fn();
  render(
    <Menu items={[]}>
      <Button onClick={added}>Add</Button>
    </Menu>,
  );
  const button = page.getByRole("button", { name: "Add" });
  await button.click();
  expect(added).toHaveBeenCalledTimes(1);
  expect(find("menu")).toBeNull();
  await expect.element(button).not.toHaveAttribute("aria-haspopup");
  await expect.element(button).not.toHaveAttribute("aria-expanded");
});

test("Space chooses once and does not open it again", async () => {
  onEdit.mockClear();
  render(<Actions />);
  trigger().element().focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(item(/Edit/)).toHaveFocus();
  await userEvent.keyboard(" ");
  await gone();
  await new Promise((resolve) => setTimeout(resolve, 60));
  expect(onEdit).toHaveBeenCalledTimes(1);
  await expect.element(trigger()).toHaveAttribute("aria-expanded", "false");
});

test("Tab and Escape leave it, a disabled row does nothing", async () => {
  render(
    <>
      <Actions />
      <input aria-label="After" />
    </>,
  );
  await trigger().click();
  (item(/Move/).element() as HTMLElement).click();
  expect(get("menu").inert).toBe(false);
  await userEvent.keyboard("{Escape}");
  await gone();
  await trigger().click();
  await userEvent.keyboard("{Tab}");
  await gone();
  await expect.element(page.getByRole("textbox")).toHaveFocus();
});

test("a link is a link, and the highlight goes to the row under the pointer", async () => {
  render(<Actions />);
  await trigger().click();
  expect(item(/Read/).element().getAttribute("href")).toBe("#docs");
  await item(/Delete/).hover();
  await expect
    .poll(() =>
      Math.abs(
        (find("menu-highlight")?.getBoundingClientRect().top ?? 0) -
          item(/Delete/)
            .element()
            .getBoundingClientRect().top,
      ),
    )
    .toBeLessThan(1);
});

test("a dialog it opened gives focus back to the button", async () => {
  function Confirm() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Actions items={[{ label: "Delete", onSelect: () => setOpen(true) }]} />
        <Dialog onClose={() => setOpen(false)} open={open} title="Sure?" />
      </>
    );
  }
  render(<Confirm />);
  await trigger().click();
  await item(/Delete/).click();
  await expect.element(page.getByRole("dialog")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(trigger()).toHaveFocus();
});

const Poster = (props: Partial<ContextMenuProps>) => (
  <RouterProvider link={(link) => <a {...link} />} pathname="/" router={router}>
    <ContextMenu aria-label="Poster" items={ITEMS} {...props}>
      <div data-testid="area" style={{ height: 200, width: 300 }}>
        <button type="button">Poster</button>
        <input aria-label="Note" />
      </div>
    </ContextMenu>
  </RouterProvider>
);
const poster = () => page.getByRole("button", { name: "Poster" });
const context = () => page.getByRole("menu", { name: "Poster" });

/** What the browser sends for a right click; `true` if its own menu stays. */
const rightClick = (element: Element, button = 2) => {
  const { left, top } = element.getBoundingClientRect();
  return element.dispatchEvent(
    new window.MouseEvent("contextmenu", {
      bubbles: true,
      button,
      cancelable: true,
      clientX: left + 5,
      clientY: top + 5,
    }),
  );
};

test("a right click opens it at the pointer over a still page", async () => {
  onEdit.mockClear();
  render(<Poster header="Dune" />);
  await poster().click({ button: "right" });
  await expect.element(context()).toHaveFocus();
  expect(get("menu-header").textContent).toBe("Dune");
  expect(document.documentElement.style.overflow).toBe("hidden");
  await expect.poll(isOverlayOpen).toBe(true);
  await item(/Edit/).click();
  expect(onEdit).toHaveBeenCalledTimes(1);
  await gone();
  await expect.poll(() => document.documentElement.style.overflow).toBe("");
  await expect.poll(isOverlayOpen).toBe(false);
});

test("from the keys it starts at the first row and gives focus back", async () => {
  render(<Poster />);
  poster().element().focus();
  rightClick(poster().element(), 0);
  await expect.element(item(/Edit/)).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(item(/Read/)).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await gone();
  await expect.element(poster()).toHaveFocus();
});

test("with no rows, or over a field, the browser's own menu stays", () => {
  const items = vi.fn(() => null);
  render(<Poster items={items} />);
  expect(rightClick(poster().element())).toBe(true);
  expect(items).toHaveBeenCalledWith(poster().element());
  render(<Poster />);
  expect(rightClick(page.getByRole("textbox").element())).toBe(true);
  expect(find("menu")).toBeNull();
});

test("a menu further in wins, and a press outside closes it", async () => {
  render(
    <>
      <ContextMenu aria-label="Page" items={[{ label: "Reload" }]}>
        <div>
          <Poster />
        </div>
      </ContextMenu>
      <button type="button">Elsewhere</button>
    </>,
  );
  await poster().click({ button: "right" });
  await expect.element(context()).toBeVisible();
  expect(document.querySelectorAll('[role="menu"]')).toHaveLength(1);
  await page.getByRole("button", { name: "Elsewhere" }).click();
  await gone();
});

test("its size is the button's too, unless the button has one", () => {
  const sized = (size: "sm" | "lg", own?: "sm") => (
    <Menu items={ITEMS} size={size}>
      <Button size={own}>Actions</Button>
    </Menu>
  );
  const height = () => trigger().element().getBoundingClientRect().height;
  const heightOf = (size: "sm" | "lg") => {
    render(<Button size={size}>{size}</Button>);
    return page
      .getByRole("button", { name: size })
      .element()
      .getBoundingClientRect().height;
  };
  const small = heightOf("sm");
  const large = heightOf("lg");
  expect(large).toBeGreaterThan(small);

  const rerender = render(sized("lg"));
  expect(height()).toBe(large);
  rerender(sized("sm"));
  expect(height()).toBe(small);
  rerender(sized("lg", "sm"));
  expect(height()).toBe(small);
});
