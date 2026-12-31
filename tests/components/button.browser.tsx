import { RouterProvider } from "@omerdlw/core/router";
import { Button, UIProvider } from "@omerdlw/ui-sdk";
import { createRef } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import {
  find,
  get,
  matrixOf,
  opacityOf,
  pointer,
  render,
} from "../support/render";
import { contrast } from "../support/themes";

const scale = () => matrixOf(get("button")).a;

test("a click, Enter and Space each press it once", async () => {
  const onClick = vi.fn();
  render(<Button onClick={onClick}>Save</Button>);
  const button = page.getByRole("button", { name: "Save" });
  await button.click();
  expect(onClick).toHaveBeenCalledTimes(1);
  await userEvent.keyboard("{Enter}");
  expect(onClick).toHaveBeenCalledTimes(2);
  await userEvent.keyboard(" ");
  expect(onClick).toHaveBeenCalledTimes(3);
});

test("a click gives it focus in every browser, unless the app objects", async () => {
  render(
    <>
      <Button>Plain</Button>
      <Button onMouseDown={(event) => event.preventDefault()}>Bold</Button>
    </>,
  );
  const plain = page.getByRole("button", { name: "Plain" });
  await plain.click();
  await expect.element(plain).toHaveFocus();
  await page.getByRole("button", { name: "Bold" }).click();
  await expect.element(plain).toHaveFocus();
});

test("a click at the very edge counts though the button shrinks", async () => {
  const onClick = vi.fn();
  render(
    <Button
      look={{ root: "w-80" }}
      motion={{ root: { press: { scale: 0.8 } } }}
      onClick={onClick}
    >
      Save
    </Button>,
  );
  const button = page.getByRole("button");
  await button.click({ delay: 400, position: { x: 2, y: 20 } });
  expect(onClick).toHaveBeenCalledTimes(1);
});

test("it shrinks while the pointer holds it and returns", async () => {
  render(<Button>Save</Button>);
  const button = get("button");
  const { left, top } = button.getBoundingClientRect();
  button.setPointerCapture = () => undefined;
  button.dispatchEvent(pointer("pointerdown", left + 5, top + 5));
  await expect.poll(scale).toBeCloseTo(0.96, 2);
  button.dispatchEvent(pointer("pointermove", left - 200, top));
  await expect.poll(scale).toBe(1);
  expect(button.dataset.pressed).toBeUndefined();
});

test("a cancelled press does not come back when the pointer returns", async () => {
  render(<Button>Save</Button>);
  const button = get("button");
  const { left, top } = button.getBoundingClientRect();
  button.setPointerCapture = () => undefined;
  button.dispatchEvent(pointer("pointerdown", left + 5, top + 5));
  await expect.poll(() => button.dataset.pressed).toBe("");
  button.dispatchEvent(pointer("lostpointercapture", left + 5, top + 5, 0));
  await expect.poll(() => button.dataset.pressed).toBeUndefined();
  button.dispatchEvent(pointer("pointermove", left + 6, top + 6, 0));
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(button.dataset.pressed).toBeUndefined();
});

test("touch leaves no hover behind", async () => {
  render(<Button>Save</Button>);
  const button = get("button");
  const over = (pointerType: string) =>
    button.dispatchEvent(
      new PointerEvent("pointerover", { bubbles: true, pointerType }),
    );
  over("touch");
  await new Promise(requestAnimationFrame);
  expect(button.dataset.hovered).toBeUndefined();
  over("mouse");
  await expect.poll(() => button.dataset.hovered).toBe("");
});

test("loading keeps focus, name and width but blocks every press", async () => {
  const onClick = vi.fn();
  const onSubmit = vi.fn((event: Event) => event.preventDefault());
  const form = (loading: boolean) => (
    <form onSubmit={(event) => onSubmit(event.nativeEvent)}>
      <Button loading={loading} onClick={onClick} type="submit">
        Save changes
      </Button>
    </form>
  );
  const draw = render(form(false));
  const button = get("button");
  const { width } = button.getBoundingClientRect();
  button.focus();
  draw(form(true));

  expect(document.activeElement).toBe(button);
  expect(button.offsetWidth).toBe(Math.round(width));
  await expect
    .element(page.getByRole("button", { name: "Save changes" }))
    .toHaveAttribute("aria-busy", "true");
  await userEvent.keyboard("{Enter}");
  button.click();
  expect(onClick).not.toHaveBeenCalled();
  expect(onSubmit).not.toHaveBeenCalled();
  await expect.poll(() => opacityOf(get("button-label"))).toBe(0);

  draw(form(false));
  await expect.poll(() => find("button-spinner")).toBeNull();
  await expect.poll(() => opacityOf(get("button-label"))).toBe(1);
  button.click();
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test("a disabled button cannot be pressed", () => {
  const onClick = vi.fn();
  render(
    <Button disabled onClick={onClick}>
      Save
    </Button>,
  );
  get("button").click();
  expect(onClick).not.toHaveBeenCalled();
});

test("with an href it is a link drawn by the app's router", async () => {
  const router = {
    back: vi.fn(),
    prefetch: vi.fn(),
    push: vi.fn(),
    replace: vi.fn(),
  };
  render(
    <RouterProvider
      link={(props) => <a {...props} data-router="" />}
      pathname="/"
      router={router}
    >
      <Button href="/films">Films</Button>
    </RouterProvider>,
  );
  const link = page.getByRole("link", { name: "Films" });
  await expect.element(link).toHaveAttribute("href", "/films");
  await expect.element(link).toHaveAttribute("data-router");
  await expect.element(link).not.toHaveAttribute("type");
});

test("a ref reaches the element", () => {
  const ref = createRef<HTMLButtonElement>();
  render(<Button ref={ref}>Save</Button>);
  expect(ref.current).toBe(get("button"));
});

test("a product's theme gives it another look, motion and spinner", async () => {
  render(
    <UIProvider themes={contrast}>
      <Button loading>Save</Button>
    </UIProvider>,
  );
  const button = get("button");
  expect(getComputedStyle(button).borderRadius).toBe("0px");
  expect(get("button-spinner").querySelector("svg")).toBeNull();
  button.dispatchEvent(
    new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }),
  );
  await expect.poll(() => matrixOf(button).e).toBe(-2);
});

test("server markup hydrates without a mismatch", async () => {
  const element = <Button loading>Save</Button>;
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(element);
  expect(opacityOf(get("button-label"))).toBe(0);
  const onRecoverableError = vi.fn();
  const consoleError = vi.spyOn(console, "error");
  const root = hydrateRoot(host, element, { onRecoverableError });
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(consoleError).not.toHaveBeenCalled();
  root.unmount();
  host.remove();
});

test("the ring is for the keyboard, never for a click", async () => {
  render(<Button>Save</Button>);
  const button = get("button");
  const ring = () => getComputedStyle(button).outlineWidth;
  await userEvent.keyboard("{Shift}");
  button.focus();
  await expect.poll(ring).toBe("2px");
  expect(getComputedStyle(button).outlineStyle).toBe("solid");
  button.blur();
  await page.getByRole("button").click();
  expect(document.activeElement).toBe(button);
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(ring()).toBe("0px");
});

test("its name reaches the form", async () => {
  render(<Button name="action">Save</Button>);
  await expect
    .element(page.getByRole("button"))
    .toHaveAttribute("name", "action");
});

/* Arbitrary properties stand for a product's own names: the merger keeps both. */
test("a product's class beats the default it does not know", () => {
  render(<Button className="[border-radius:3px] [height:50px]">Save</Button>);
  const { borderTopLeftRadius, height } = getComputedStyle(get("button"));
  expect([borderTopLeftRadius, height]).toEqual(["3px", "50px"]);
});

test("a product's class at rest leaves the default hover as it is", async () => {
  render(<Button className="[background-color:red]">Save</Button>);
  const fill = () => getComputedStyle(get("button")).backgroundColor;
  expect(fill()).toBe("rgb(255, 0, 0)");
  await page.getByRole("button").hover();
  await expect.poll(fill).not.toBe("rgb(255, 0, 0)");
});
