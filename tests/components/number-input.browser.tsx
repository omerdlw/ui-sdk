import { Field, NumberInput, type NumberInputProps } from "@omerdlw/ui-sdk";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { get, pointer, render } from "../support/render";

const control = () => get("number-input-control") as HTMLInputElement;
const Count = (props: NumberInputProps) => (
  <NumberInput aria-label="Count" {...props} />
);
const button = (name: string) => page.getByRole("button", { name });

test("its buttons step, start from nothing, and close at the limits", async () => {
  const onChange = vi.fn();
  render(<Count max={2} min={0} onChange={onChange} />);
  expect(control().value).toBe("");
  await button("Increase").click();
  await button("Increase").click();
  expect(onChange.mock.calls).toEqual([[1], [2]]);
  expect(get("number-input-increase").getAttribute("aria-disabled")).toBe(
    "true",
  );
  await userEvent.click(get("number-input-increase"), { force: true });
  expect(onChange).toHaveBeenCalledTimes(2);
  await button("Decrease").click();
  expect(control().value).toBe("1");
  render(<Count min={5} onChange={onChange} />);
  await button("Increase").click();
  expect(onChange).toHaveBeenLastCalledWith(5);
});

test("a held button goes on and stops at the limit", async () => {
  const onChange = vi.fn();
  render(<Count defaultValue={0} max={4} onChange={onChange} />);
  const increase = get("number-input-increase");
  /** Only a real pointer can be captured. */
  increase.setPointerCapture = vi.fn();
  increase.dispatchEvent(pointer("pointerdown", 0, 0));
  await expect.poll(() => control().value).toBe("4");
  await new Promise((resolve) => setTimeout(resolve, 150));
  expect(onChange).toHaveBeenCalledTimes(4);
});

test("the keys step by one and by ten, and the reader hears it", async () => {
  render(<Count defaultValue={12} max={100} min={0} step={0.5} />);
  control().focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(control().value).toBe("12.5");
  await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}");
  expect(control().value).toBe("17.5");
  await userEvent.keyboard("{PageDown}{ArrowDown}");
  expect(control().value).toBe("12");
  const spin = page.getByRole("spinbutton", { name: "Count" });
  await expect.element(spin).toHaveAttribute("aria-valuenow", "12");
  await expect.element(spin).toHaveAttribute("aria-valuemax", "100");
});

test("writing is left alone; what is out of the limits is corrected on leaving", async () => {
  const onChange = vi.fn();
  render(<Count max={99} min={10} onChange={onChange} />);
  control().focus();
  await userEvent.keyboard("1");
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.keyboard("x2");
  expect(control().value).toBe("12");
  expect(onChange.mock.calls).toEqual([[12]]);
  await userEvent.keyboard("0");
  expect(control().value).toBe("120");
  expect(onChange).toHaveBeenCalledTimes(1);
  control().blur();
  await expect.poll(() => control().value).toBe("99");
  expect(onChange).toHaveBeenLastCalledWith(99);
  await userEvent.fill(control(), "");
  expect(onChange).toHaveBeenLastCalledWith(null);
});

test("half a number is given up on leaving", async () => {
  const onChange = vi.fn();
  render(<Count defaultValue={5} onChange={onChange} />);
  await userEvent.fill(control(), "-");
  control().blur();
  await expect.poll(() => control().value).toBe("5");
  expect(onChange).not.toHaveBeenCalled();
});

test("it speaks the language, and loses its groups while it is written in", async () => {
  const onChange = vi.fn();
  render(
    <Count
      defaultValue={1250}
      format={{ currency: "TRY", style: "currency" }}
      labels={{ decrease: "Azalt", increase: "Artır" }}
      locale="tr"
      onChange={onChange}
    />,
  );
  expect(control().value).toBe("₺1.250,00");
  await expect
    .element(page.getByRole("spinbutton"))
    .toHaveAttribute("aria-valuetext", "₺1.250,00");
  control().focus();
  await expect.poll(() => control().value).toBe("1250");
  await userEvent.keyboard("{End}{Backspace}");
  expect(onChange).toHaveBeenLastCalledWith(125);
  await userEvent.keyboard(",5");
  expect(onChange).toHaveBeenLastCalledWith(125.5);
  control().blur();
  await expect.poll(() => control().value).toBe("₺125,50");
  await button("Artır").click();
  expect(onChange).toHaveBeenLastCalledWith(126);
});

test("Enter sends the corrected number, and a pasted price is read", async () => {
  let sent: unknown;
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        sent = new FormData(event.currentTarget).get("price");
      }}
    >
      <Count locale="tr" max={2000} name="price" />
      <button>Send</button>
    </form>,
  );
  control().focus();
  control().dispatchEvent(
    new InputEvent("beforeinput", {
      cancelable: true,
      data: "1.250,50 TL",
      inputType: "insertFromPaste",
    }),
  );
  await expect.poll(() => control().value).toBe("1.250,50");
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => sent).toBe("1250.5");
  await userEvent.fill(control(), "9999");
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => sent).toBe("2000");
});

test("closed, it does nothing; a field closes it too", async () => {
  const onChange = vi.fn();
  render(
    <Field disabled label="Count">
      <NumberInput defaultValue={1} onChange={onChange} />
    </Field>,
  );
  await expect
    .element(page.getByRole("spinbutton", { name: "Count" }))
    .toBeDisabled();
  get("number-input-increase").click();
  expect(onChange).not.toHaveBeenCalled();
  render(<Count defaultValue={1} onChange={onChange} readOnly />);
  control().focus();
  await userEvent.keyboard("{ArrowUp}");
  expect(onChange).not.toHaveBeenCalled();
});
