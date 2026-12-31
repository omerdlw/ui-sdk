import { RouterProvider } from "@omerdlw/core/router";
import { Pagination, type PaginationProps } from "@omerdlw/ui-sdk";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { get, render } from "../support/render";

const Films = (props: Partial<PaginationProps>) => (
  <Pagination count={20} {...props} />
);
const button = (name: string) =>
  page.getByRole("button", { exact: true, name });
const current = () =>
  document.querySelector('[aria-current="page"]')?.textContent;
const offset = () => {
  const thumb = get("pagination-thumb").getBoundingClientRect();
  const item = document
    .querySelector('[aria-current="page"]')!
    .getBoundingClientRect();
  return Math.abs(thumb.left - item.left);
};

test("a press chooses, the arrows step, and the thumb comes along", async () => {
  const onChange = vi.fn();
  render(<Films onChange={onChange} />);
  await button("Page 4").click();
  await expect.poll(current).toBe("4");
  await button("Next page").click();
  await button("Next page").click();
  await expect.poll(current).toBe("6");
  await button("Previous page").click();
  expect(onChange.mock.calls).toEqual([[4], [5], [6], [5]]);
  await expect.poll(offset).toBeLessThan(0.6);
});

test("at an end the arrow is closed but keeps the focus", async () => {
  const onChange = vi.fn();
  render(<Films defaultPage={2} onChange={onChange} />);
  const previous = button("Previous page");
  (previous.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect.poll(current).toBe("1");
  await expect.element(previous).toHaveAttribute("aria-disabled", "true");
  await expect.element(previous).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(onChange).toHaveBeenCalledTimes(1);
});

test("with addresses every page is a link", async () => {
  const router = {
    back: vi.fn(),
    prefetch: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
  };
  render(
    <RouterProvider
      link={(props) => <a {...props} />}
      pathname="/"
      router={router}
    >
      <Films href={(at) => `?page=${at}`} page={3} />
    </RouterProvider>,
  );
  await expect
    .element(page.getByRole("link", { name: "Page 4" }))
    .toHaveAttribute("href", "?page=4");
  await expect
    .element(page.getByRole("link", { name: "Next page" }))
    .toHaveAttribute("href", "?page=4");
});

test("held by the app it waits, and a page past the end is the last", async () => {
  const draw = render(<Films page={2} />);
  await button("Page 3").click();
  expect(current()).toBe("2");
  draw(<Films count={3} page={9} />);
  await expect.poll(current).toBe("3");
});
