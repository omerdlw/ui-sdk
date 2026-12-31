import { isOverlayOpen } from "@omerdlw/core/hooks";
import {
  Button,
  Dialog,
  type DialogProps,
  Input,
  Select,
} from "@omerdlw/ui-sdk";
import { useRef, useState } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, opacityOf, render } from "../support/render";

const onClose = vi.fn();

function Rename(props: Partial<DialogProps> & { atOnce?: boolean }) {
  const { atOnce = false, ...dialog } = props;
  const [open, setOpen] = useState(atOnce);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename</Button>
      <Dialog
        description="Everyone sees it"
        onClose={() => {
          onClose();
          setOpen(false);
        }}
        open={open}
        title="Rename list"
        {...dialog}
      />
    </>
  );
}
const dialog = () => page.getByRole("dialog", { name: "Rename list" });
const gone = () => expect.poll(() => find("dialog")).toBeNull();
const open = () => page.getByRole("button", { name: "Rename" }).click();

test("it opens over a still page and takes the focus", async () => {
  render(<Rename />);
  expect(find("dialog")).toBeNull();
  await open();
  await expect.element(dialog()).toHaveFocus();
  await expect
    .element(dialog())
    .toHaveAccessibleDescription("Everyone sees it");
  expect(get("dialog").matches(":modal")).toBe(true);
  expect(document.documentElement.style.overflow).toBe("hidden");
  await expect.poll(() => opacityOf(get("dialog-panel"))).toBe(1);
});

test("the framework knows the page is covered while it is open", async () => {
  render(<Rename />);
  await expect.poll(isOverlayOpen).toBe(false);
  await open();
  await expect.poll(isOverlayOpen).toBe(true);
  await userEvent.keyboard("{Escape}");
  await expect.poll(isOverlayOpen).toBe(false);
});

test("Escape, the button and the backdrop close it; focus goes back at once", async () => {
  render(<Rename />);
  const trigger = page.getByRole("button", { name: "Rename" });
  const ways = [
    () => userEvent.keyboard("{Escape}"),
    () => page.getByRole("button", { name: "Close" }).click(),
    () => userEvent.click(get("dialog-backdrop"), { position: { x: 5, y: 5 } }),
  ];
  for (const close of ways) {
    onClose.mockClear();
    await open();
    await expect.element(dialog()).toHaveFocus();
    await close();
    expect(onClose).toHaveBeenCalledTimes(1);
    await expect.element(trigger).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("");
    await gone();
  }
});

test("it leaves, though the browser never says that its move has ended", async () => {
  const deaf = vi
    .spyOn(Animation.prototype, "onfinish", "set")
    .mockReturnValue(undefined);
  try {
    render(<Rename />);
    await open();
    await userEvent.keyboard("{Escape}");
    await gone();
    expect(deaf).toHaveBeenCalled();
  } finally {
    deaf.mockRestore();
  }
});

test("a press inside, or one that began inside, closes nothing", async () => {
  onClose.mockClear();
  render(<Rename atOnce>Body</Rename>);
  await userEvent.click(get("dialog-body"));
  await userEvent.dragAndDrop(get("dialog-body"), get("dialog-backdrop"), {
    targetPosition: { x: 5, y: 5 },
  });
  expect(onClose).not.toHaveBeenCalled();
});

test("one that has to be answered has no other way out", async () => {
  onClose.mockClear();
  render(<Rename atOnce dismissible={false} />);
  expect(find("dialog-close")).toBeNull();
  await userEvent.keyboard("{Escape}{Escape}");
  await userEvent.click(get("dialog-backdrop"), { position: { x: 5, y: 5 } });
  expect(onClose).not.toHaveBeenCalled();
  expect(get("dialog").matches(":modal")).toBe(true);
});

test("focus can start in a field", async () => {
  function Named() {
    const field = useRef<HTMLInputElement>(null);
    return (
      <Rename atOnce focus={field}>
        <Input aria-label="Name" ref={field} />
      </Rename>
    );
  }
  render(<Named />);
  await expect
    .element(page.getByRole("textbox", { name: "Name" }))
    .toHaveFocus();
});

test("Escape closes the innermost thing first", async () => {
  onClose.mockClear();
  render(
    <Rename atOnce>
      <Select aria-label="Sort" items={[{ label: "New", value: "new" }]} />
    </Rename>,
  );
  await page.getByRole("combobox").click();
  await expect.element(page.getByRole("option")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => find("select-popup")).toBeNull();
  expect(onClose).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("opened again while it leaves, it comes back whole", async () => {
  const slow = { panel: { exit: { spring: "heavy" } } } as const;
  const draw = render(<Rename motion={slow} open />);
  draw(<Rename motion={slow} open={false} />);
  await expect
    .poll(() => opacityOf(get("dialog-panel")), { interval: 5 })
    .toBeLessThan(0.9);
  draw(<Rename motion={slow} open />);
  await expect
    .poll(() => opacityOf(get("dialog-panel")), { timeout: 3000 })
    .toBe(1);
  expect(get("dialog").matches(":modal")).toBe(true);
  expect(get("dialog").inert).toBe(false);
});

test("taken off the page while open, it leaves nothing locked", () => {
  const draw = render(<Rename atOnce />);
  draw(null);
  expect(document.documentElement.style.overflow).toBe("");
  expect(find("dialog")).toBeNull();
});

test("given only children, it is a blank surface for them", async () => {
  onClose.mockClear();
  render(
    <Dialog aria-label="Poster" motion={false} onClose={onClose} open>
      <div data-testid="own">Mine</div>
    </Dialog>,
  );
  expect(find("dialog-header")).toBeNull();
  expect(find("dialog-close")).toBeNull();
  const panel = get("dialog-panel").getBoundingClientRect();
  const own = page.getByTestId("own").element().getBoundingClientRect();
  expect([own.left, own.top, own.width]).toEqual([
    panel.left,
    panel.top,
    panel.width,
  ]);
  await userEvent.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("a long blank one stays in the window and scrolls", () => {
  render(
    <Dialog aria-label="Terms" motion={false} onClose={onClose} open>
      <div style={{ height: 3000 }} />
    </Dialog>,
  );
  const body = get("dialog-body");
  expect(
    get("dialog-panel").getBoundingClientRect().bottom,
  ).toBeLessThanOrEqual(innerHeight);
  expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
});
