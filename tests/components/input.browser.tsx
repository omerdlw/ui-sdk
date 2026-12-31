import { Input } from "@omerdlw/ui-sdk";
import { createRef, useState } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, matrixOf, render } from "../support/render";

test("it is a plain input: props, ref, form and native events", async () => {
  const ref = createRef<HTMLInputElement>();
  const onChange = vi.fn();
  render(
    <form>
      <Input
        aria-label="Email"
        name="email"
        onChange={({ target }) => {
          onChange(target.value);
        }}
        ref={ref}
        type="email"
      />
    </form>,
  );
  const field = page.getByRole("textbox", { name: "Email" });
  await field.fill("ada@x.com");
  expect(ref.current).toBe(get("input-control"));
  expect(ref.current?.type).toBe("email");
  expect(onChange).toHaveBeenLastCalledWith("ada@x.com");
  expect(new FormData(document.querySelector("form")!).get("email")).toBe(
    "ada@x.com",
  );
});

test("a click anywhere in the box writes, but a button in it stays a button", async () => {
  const onClick = vi.fn();
  render(
    <Input
      aria-label="Search"
      end={<button onClick={onClick}>Clear</button>}
      start={<i>@</i>}
    />,
  );
  const control = get("input-control");
  await page.getByText("@").click();
  expect(document.activeElement).toBe(control);
  await expect.poll(() => get("input").dataset.focused).toBe("");
  await page.getByRole("button", { name: "Clear" }).click();
  expect(onClick).toHaveBeenCalledTimes(1);
  await userEvent.keyboard("{Shift}");
});

test("focus moves what comes before the text", async () => {
  render(<Input aria-label="Search" start={<i>@</i>} />);
  get("input-control").focus();
  await expect.poll(() => matrixOf(get("input-start")).a).toBeCloseTo(1.1, 2);
  get("input-control").blur();
  await expect.poll(() => matrixOf(get("input-start")).a).toBeCloseTo(1, 2);
});

test("invalid and disabled are told to everyone", async () => {
  render(
    <>
      <Input aria-label="Email" invalid />
      <Input aria-label="Closed" disabled />
    </>,
  );
  const email = page.getByRole("textbox", { name: "Email" });
  await expect.element(email).toHaveAttribute("aria-invalid", "true");
  expect(get("input").dataset.invalid).toBe("");
  const closed = page.getByRole("textbox", { name: "Closed" });
  await expect.element(closed).toBeDisabled();
  const box = closed.element().parentElement!;
  expect(getComputedStyle(box).opacity).toBe("0.5");
});

test("a price takes a number and nothing else, typed or pasted", async () => {
  const onChange = vi.fn();
  render(
    <Input
      aria-label="Price"
      end="TRY"
      onChange={({ target }) => {
        onChange(target.value);
      }}
      only="decimal"
    />,
  );
  const control = get("input-control") as HTMLInputElement;
  expect(control.inputMode).toBe("decimal");
  control.focus();
  await userEvent.keyboard("a1x2,,5.e");
  expect(control.value).toBe("12,5");
  expect(onChange.mock.calls.map(([value]) => value as string)).toEqual([
    "1",
    "12",
    "12,",
    "12,5",
  ]);
  control.select();
  control.dispatchEvent(
    new InputEvent("beforeinput", {
      cancelable: true,
      data: "1.250,50 TL",
      inputType: "insertFromPaste",
    }),
  );
  expect(control.value).toBe("1250,50");
  expect(onChange).toHaveBeenLastCalledWith("1250,50");
});

const control = () => get("input-control") as HTMLInputElement;

test("a password can be looked at, and focus stays in the text", async () => {
  render(<Input aria-label="Password" defaultValue="secret" type="password" />);
  control().focus();
  control().setSelectionRange(3, 3);
  await page.getByRole("button", { name: "Show password" }).click();
  expect(control().type).toBe("text");
  expect(control().spellcheck).toBe(false);
  expect(document.activeElement).toBe(control());
  await page.getByRole("button", { name: "Hide password" }).click();
  expect(control().type).toBe("password");
  expect(control().value).toBe("secret");
});

test("a shown password is hidden before the form is sent", async () => {
  let sentAs = "";
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        sentAs = control().type;
      }}
    >
      <Input aria-label="Password" defaultValue="secret" type="password" />
      <button>Send</button>
    </form>,
  );
  await page.getByRole("button", { name: "Show password" }).click();
  await page.getByRole("button", { name: "Send" }).click();
  await expect.poll(() => control().type).toBe("password");
  expect(sentAs).toBe("password");
  await expect
    .element(page.getByRole("button", { name: "Show password" }))
    .toBeVisible();
});

test("Caps Lock is warned of while a password is written", async () => {
  render(<Input aria-label="Password" type="password" />);
  control().focus();
  const key = (on: boolean) =>
    control().dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        key: "A",
        modifierCapsLock: on,
      }),
    );
  key(true);
  await expect
    .element(page.getByRole("img", { name: "Caps Lock is on" }))
    .toBeVisible();
  key(false);
  await expect.poll(() => find("input-caps")).toBeNull();
});

test("a search is cleared by its button and by Escape, which goes no further", async () => {
  const onChange = vi.fn();
  const onKeyDown = vi.fn();
  render(
    <div onKeyDown={onKeyDown}>
      <Input
        aria-label="Search"
        labels={{ clear: "Temizle" }}
        onChange={({ target }) => {
          onChange(target.value);
        }}
        type="search"
      />
    </div>,
  );
  expect(get("input-start").querySelector("svg")).not.toBeNull();
  expect(find("input-action")).toBeNull();
  control().focus();
  await userEvent.keyboard("ada");
  await page.getByRole("button", { name: "Temizle" }).click();
  expect(control().value).toBe("");
  expect(onChange).toHaveBeenLastCalledWith("");
  expect(document.activeElement).toBe(control());
  await expect.poll(() => find("input-action")).toBeNull();

  await userEvent.keyboard("ada");
  onKeyDown.mockClear();
  await userEvent.keyboard("{Escape}");
  expect(control().value).toBe("");
  expect(onKeyDown).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  expect(onKeyDown).toHaveBeenCalledTimes(1);
});

test("a search the app holds shows its button by the app's value", async () => {
  function Held() {
    const [text, setText] = useState("ada");
    return (
      <Input
        aria-label="Search"
        onChange={(event) => setText(event.target.value)}
        type="search"
        value={text}
      />
    );
  }
  render(<Held />);
  await page.getByRole("button", { name: "Clear" }).click();
  expect(control().value).toBe("");
  await expect.poll(() => find("input-action")).toBeNull();
});

test("a form's reset takes the clear button away", async () => {
  render(
    <form>
      <Input aria-label="Search" type="search" />
    </form>,
  );
  control().focus();
  await userEvent.keyboard("ada");
  await expect.poll(() => find("input-action")).not.toBeNull();
  document.querySelector("form")!.reset();
  await expect.poll(() => find("input-action")).toBeNull();
});

test("the app's own start and end win over those of the type", () => {
  render(
    <Input aria-label="Email" end="@acme.com" start={null} type="email" />,
  );
  expect(find("input-start")).toBeNull();
  expect(get("input-end").textContent).toBe("@acme.com");
  render(<Input aria-label="Email" type="email" />);
  expect(get("input-start").querySelector("svg")).not.toBeNull();
});

test("the button in the box shows focus only when it has it", async () => {
  render(<Input aria-label="Password" type="password" />);
  await userEvent.keyboard("{Shift}");
  control().focus();
  await expect.poll(() => get("input").dataset.focused).toBe("");
  expect(get("input-action").dataset.focused).toBeUndefined();
  get("input-action").focus();
  await expect.poll(() => get("input-action").dataset.focused).toBe("");
});
