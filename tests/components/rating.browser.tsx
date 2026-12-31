import { Rating, type RatingProps } from "@omerdlw/ui-sdk";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { get, pointer, render } from "../support/render";

const Film = (props: RatingProps) => <Rating aria-label="Film" {...props} />;
const film = () => page.getByRole("slider", { name: "Film" });
const level = () =>
  Number(get("rating").style.getPropertyValue("--ui-rating-level"));
const at = (stars: number) => {
  const { left, width } = get("rating").getBoundingClientRect();
  return left + (stars / 5) * width;
};
const send = (type: string, x: number, buttons = 1) => {
  const root = get("rating");
  root.setPointerCapture = () => undefined;
  root.dispatchEvent(pointer(type, x, 0, buttons));
};
const press = (stars: number) => {
  send("pointerdown", at(stars));
  send("pointerup", at(stars), 0);
};

test("a press gives stars, the same press takes them back", async () => {
  const onChange = vi.fn();
  render(<Film onChange={onChange} />);
  await expect.element(film()).toHaveAttribute("aria-valuetext", "Not rated");
  press(3.6);
  await expect.poll(level).toBe(4);
  await expect
    .element(film())
    .toHaveAttribute("aria-valuetext", "4 of 5 stars");
  press(3.6);
  await expect.poll(level).toBe(0);
  expect(onChange.mock.calls).toEqual([[4], [null]]);
});

test("half stars, and a drag across that ends where it is let go", async () => {
  const onChange = vi.fn();
  render(<Film onChange={onChange} step={0.5} />);
  press(2.3);
  expect(onChange).toHaveBeenLastCalledWith(2.5);
  send("pointerdown", at(0.8));
  send("pointermove", at(3.2));
  await expect.poll(level).toBe(3.5);
  expect(onChange).toHaveBeenCalledTimes(1);
  send("pointermove", at(4.9));
  send("pointerup", at(4.9), 0);
  expect(onChange).toHaveBeenLastCalledWith(5);
});

test("the pointer shows what it would give, but not right after clearing", async () => {
  render(<Film defaultValue={2} />);
  send("pointermove", at(4.5), 0);
  await expect.poll(level).toBe(5);
  get("rating").dispatchEvent(
    new PointerEvent("pointerout", { bubbles: true, pointerType: "mouse" }),
  );
  await expect.poll(level).toBe(2);
  press(1.5);
  send("pointermove", at(1.4), 0);
  await expect.poll(level).toBe(0);
  send("pointermove", at(2.5), 0);
  await expect.poll(level).toBe(3);
});

test("the keys rate too, down to none, and a form gets it", async () => {
  render(
    <form>
      <Film defaultValue={1} name="film" />
    </form>,
  );
  const sent = () => new FormData(document.querySelector("form")!).get("film");
  await userEvent.keyboard("{Shift}");
  (film().element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowRight}");
  await expect.poll(sent).toBe("2");
  expect(get("rating").dataset.focused).toBe("");
  await userEvent.keyboard("{Home}");
  await expect.poll(sent).toBeNull();
});

test("read only it is a picture of any value", async () => {
  render(<Film readOnly value={4.3} />);
  await expect
    .element(page.getByRole("img", { name: "Film: 4.3 of 5 stars" }))
    .toBeVisible();
  expect(level()).toBe(4.3);
  press(1);
  expect(level()).toBe(4.3);
});

test("a disabled one takes nothing", () => {
  const onChange = vi.fn();
  render(<Film disabled onChange={onChange} />);
  press(3);
  expect(onChange).not.toHaveBeenCalled();
});
