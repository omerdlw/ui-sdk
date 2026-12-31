import { Button, Dialog, Popover, Select } from "@omerdlw/ui-sdk";
import { useRef } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

const trigger = () => page.getByRole("button", { name: "Filter" });
const gone = () => expect.poll(() => find("popover")).toBeNull();

test("it opens beside its button, is named by it, and its content can close it", async () => {
  render(
    <Popover content={(close) => <button onClick={close}>Apply</button>}>
      <Button>Filter</Button>
    </Popover>,
  );
  await trigger().click();
  await expect
    .element(page.getByRole("dialog", { name: "Filter" }))
    .toBeVisible();
  const from = get("button").getBoundingClientRect();
  await expect
    .poll(() => get("popover").getBoundingClientRect().top - from.bottom)
    .toBeCloseTo(6, 0);
  await page.getByRole("button", { name: "Apply" }).click();
  await gone();
  await expect.element(trigger()).toHaveFocus();
});

test("the button closes it again, and so does a press outside", async () => {
  render(
    <div>
      <p style={{ marginTop: 300 }}>Outside</p>
      <Popover content="Words">
        <Button>Filter</Button>
      </Popover>
    </div>,
  );
  await trigger().click();
  await trigger().click();
  await gone();
  await trigger().click();
  await page.getByText("Outside").click();
  await gone();
});

test("focus goes first where it is sent", async () => {
  function Search() {
    const field = useRef<HTMLInputElement>(null);
    return (
      <Popover content={<input aria-label="Name" ref={field} />} focus={field}>
        <Button>Filter</Button>
      </Popover>
    );
  }
  render(<Search />);
  await trigger().click();
  await expect.element(page.getByRole("textbox")).toHaveFocus();
});

test("Escape closes the innermost first: a Select, the popover, the dialog", async () => {
  const onClose = vi.fn();
  render(
    <Dialog onClose={onClose} open title="Settings">
      <Popover
        content={
          <Select aria-label="Role" items={[{ label: "Editor", value: "e" }]} />
        }
      >
        <Button>Filter</Button>
      </Popover>
    </Dialog>,
  );
  await trigger().click();
  await page.getByRole("combobox").click();
  await expect.poll(() => find("select-popup")).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => find("select-popup")).toBeNull();
  expect(find("popover")).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await gone();
  expect(onClose).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("its size is the button's too, unless the button has one", () => {
  const sized = (size: "sm" | "lg", own?: "sm") => (
    <Popover content="Words" size={size}>
      <Button size={own}>Filter</Button>
    </Popover>
  );
  const height = () => trigger().element().getBoundingClientRect().height;
  const draw = render(sized("sm"));
  const small = height();
  draw(sized("lg"));
  expect(height()).toBeGreaterThan(small);
  draw(sized("lg", "sm"));
  expect(height()).toBe(small);
});
