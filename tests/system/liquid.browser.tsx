import { Button, button, defineTheme, UIProvider } from "@omerdlw/ui-sdk";
import type { ReactNode } from "react";
import { beforeEach, expect, test } from "vitest";

import type { Liquid } from "../../src/system";
import { get, render } from "../support/render";

let running = 0;

const liquid: Liquid = {
  mount: () => {
    running += 1;
    return () => {
      running -= 1;
    };
  },
  themes: [
    defineTheme(button, {
      look: { root: "rounded-none" },
      motion: { root: { press: false } },
    }),
  ],
};

const radiusOf = (name: string) => {
  const found = Array.from(document.querySelectorAll("button")).find(
    ({ textContent }) => textContent === name,
  );
  return getComputedStyle(found!).borderRadius;
};

const own = () => get("button").hasAttribute("data-own-motion");

beforeEach(() => {
  running = 0;
});

test("liquid lies under the product's themes and over the SDK", () => {
  const themes = [defineTheme(button, { look: { root: "rounded-[7px]" } })];
  render(
    <>
      <UIProvider liquid={liquid}>
        <Button>Liquid</Button>
      </UIProvider>
      <UIProvider themes={themes}>
        <UIProvider liquid={liquid}>
          <Button>Product</Button>
        </UIProvider>
      </UIProvider>
    </>,
  );
  expect(radiusOf("Liquid")).toBe("0px");
  expect(radiusOf("Product")).toBe("7px");
});

test("false turns it off for what is inside", () => {
  render(
    <UIProvider liquid={liquid}>
      <Button>Outer</Button>
      <UIProvider>
        <Button>Follows</Button>
      </UIProvider>
      <UIProvider liquid={false}>
        <Button>Inner</Button>
      </UIProvider>
    </UIProvider>,
  );
  expect(radiusOf("Outer")).toBe("0px");
  expect(radiusOf("Follows")).toBe("0px");
  expect(radiusOf("Inner")).toBe("10px");
});

test("it runs while a provider asks for it", () => {
  const draw = render(<UIProvider liquid={liquid} />);
  expect(running).toBe(1);
  draw(<UIProvider liquid={false} />);
  expect(running).toBe(0);
});

test("a part says when its motion is its own", () => {
  const product = [
    defineTheme(button, { motion: { root: { press: { scale: 0.9 } } } }),
  ];
  const under = (node: ReactNode) => (
    <UIProvider liquid={liquid}>{node}</UIProvider>
  );
  const draw = render(under(<Button>Save</Button>));
  expect(own()).toBe(false);
  draw(under(<Button motion={false}>Save</Button>));
  expect(own()).toBe(true);
  draw(
    under(
      <UIProvider themes={product}>
        <Button>Save</Button>
      </UIProvider>,
    ),
  );
  expect(own()).toBe(true);
  draw(<Button motion={false}>Save</Button>);
  expect(own()).toBe(false);
});
