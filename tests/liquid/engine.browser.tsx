import { Button, UIProvider } from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { server } from "vitest/browser";

import { get, render } from "../support/render";

const lenses = server.browser === "chromium";

const Glass = ({
  children,
  kind,
  name,
  side = 100,
}: {
  children?: ReactNode;
  kind: string;
  name: string;
  side?: number;
}) => (
  <div
    className={kind}
    data-part={name}
    data-pressed=""
    style={{ borderRadius: 10, height: side, width: side * 2 }}
  >
    {children}
  </div>
);

const filterOf = (name: string) =>
  getComputedStyle(get(name)).getPropertyValue("backdrop-filter");
const settled = () => new Promise((resolve) => setTimeout(resolve, 400));

const leftovers = () =>
  document.querySelectorAll('[style*="--_ui-glass-"]').length +
  Number(document.documentElement.hasAttribute("data-ui-lens"));

test("each kind of glass gets its lens, where there are lenses", async () => {
  render(
    <UIProvider liquid={liquid}>
      <Glass kind="ui-glass" name="floating">
        <Glass kind="ui-glass-sheer" name="inside" side={40} />
        <Glass kind="ui-glass" name="over" side={40} />
      </Glass>
      <Glass kind="ui-glass-sheer" name="control" side={40} />
      <Glass kind="ui-glass-clear" name="thumb" side={20} />
      <Glass kind="ui-glass-clear ui-glass-loupe" name="drop" side={20} />
      <Glass kind="ui-glass-clear" name="small" side={12} />
    </UIProvider>,
  );
  if (!lenses) {
    await settled();
    for (const name of ["floating", "control", "over"])
      expect(filterOf(name)).toContain("saturate(");
    for (const name of ["inside", "thumb"]) expect(filterOf(name)).toBe("none");
    return;
  }
  for (const name of ["floating", "over", "control", "thumb", "drop"])
    await expect.poll(() => filterOf(name)).toContain("url(");
  expect(filterOf("inside")).toBe("none");
  expect(filterOf("small")).toBe("none");
});

test("no surface blurs what lies behind it, which costs as much as its lens", async () => {
  const names = ["floating", "control", "over"];
  render(
    <UIProvider liquid={liquid}>
      <Glass kind="ui-glass" name="floating">
        <Glass kind="ui-glass" name="over" side={40} />
      </Glass>
      <Glass kind="ui-glass-sheer" name="control" side={40} />
    </UIProvider>,
  );
  if (lenses)
    for (const name of names)
      await expect.poll(() => filterOf(name)).toContain("url(");
  for (const name of names) {
    const filter = filterOf(name);
    expect(filter).not.toContain("blur(");
    for (const [, id = ""] of filter.matchAll(/url\("?#([^")]+)"?\)/g))
      expect(
        document.getElementById(id)?.querySelector("feGaussianBlur"),
        `${name} ${id}`,
      ).toBeNull();
  }
});

test("the last provider to leave takes everything with it", async () => {
  const page = (first: boolean, second: boolean) => (
    <>
      <UIProvider liquid={first && liquid} />
      <UIProvider liquid={second && liquid} />
      <Glass kind="ui-glass" name="floating" />
    </>
  );
  const draw = render(page(true, true));
  if (lenses) await expect.poll(() => filterOf("floating")).toContain("url(");
  draw(page(true, false));
  await settled();
  if (lenses) expect(filterOf("floating")).toContain("url(");
  draw(page(false, false));
  await settled();
  expect(leftovers()).toBe(0);
});

test("from the server there is a tint, and never a blur", () => {
  const host = document.createElement("div");
  document.body.append(host);
  host.innerHTML = renderToString(
    <UIProvider liquid={liquid}>
      <Button>Save</Button>
    </UIProvider>,
  );
  const style = getComputedStyle(host.querySelector("button")!);
  const filter =
    style.getPropertyValue("backdrop-filter") ||
    style.getPropertyValue("-webkit-backdrop-filter");
  expect(filter).toContain("saturate(");
  expect(filter).not.toContain("blur(");
  host.remove();
});
