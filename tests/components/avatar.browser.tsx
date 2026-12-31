import { Avatar } from "@omerdlw/ui-sdk";
import { expect, test } from "vitest";
import { page } from "vitest/browser";

import { BROKEN, picture } from "../support/pictures";
import { find, get, opacityOf, render } from "../support/render";

const letters = () => get("avatar-fallback").textContent;

test("draws the first letters of the first and last name", () => {
  const draw = render(<Avatar name="Ada King Lovelace" />);
  expect(letters()).toBe("AL");
  draw(<Avatar name="  plato " />);
  expect(letters()).toBe("p");
  draw(<Avatar name="Ada" fallback="?" />);
  expect(letters()).toBe("?");
});

test("capitals follow the language of the page", () => {
  render(
    <div lang="tr">
      <Avatar name="ilker ışık" />
    </div>,
  );
  expect(get("avatar-fallback").innerText).toBe("İI");
});

test("has one name, whatever it shows; without a name it is only decoration", async () => {
  const draw = render(<Avatar name="Ada Lovelace" src={picture()} />);
  const ada = page.getByRole("img", { name: "Ada Lovelace" });
  await expect.element(ada).toBeVisible();
  expect(ada.elements()).toHaveLength(1);
  draw(<Avatar />);
  expect(get("avatar").getAttribute("aria-hidden")).toBe("true");
  expect(get("avatar-fallback").querySelector("svg")).not.toBeNull();
});

test("the initials give way to the picture and come back when it breaks", async () => {
  const draw = render(<Avatar name="Ada" src={picture()} />);
  expect(letters()).toBe("A");
  await expect.poll(() => opacityOf(get("avatar-picture"))).toBe(1);
  await expect.poll(() => find("avatar-fallback")).toBeNull();
  draw(<Avatar name="Ada" src={BROKEN} />);
  await expect.poll(() => find("avatar-picture")).toBeNull();
  expect(letters()).toBe("A");
});

test("the letters grow with it, at any size", () => {
  const draw = render(<Avatar name="Ada" size="xs" />);
  const sizeOf = () =>
    Number.parseFloat(getComputedStyle(get("avatar-fallback")).fontSize);
  expect(get("avatar").offsetWidth).toBe(24);
  expect(sizeOf()).toBeCloseTo(24 * 0.38, 0);
  draw(<Avatar className="size-20" name="Ada" />);
  expect(get("avatar").offsetWidth).toBe(80);
  expect(sizeOf()).toBeCloseTo(80 * 0.38, 0);
});
