import { act, type ReactNode, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { expect } from "vitest";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}

let mounted: { root: Root; host: HTMLElement } | null = null;

const flush = (work: () => void) => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  act(work);
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;
};

export function render(node: ReactNode): (next: ReactNode) => void {
  unmount();
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  mounted = { host, root };
  const draw = (next: ReactNode) =>
    flush(() => root.render(<StrictMode>{next}</StrictMode>));
  draw(node);
  return draw;
}

export function unmount(): void {
  if (!mounted) return;
  const { host, root } = mounted;
  mounted = null;
  flush(() => root.unmount());
  host.remove();
}

export const find = (part: string): HTMLElement | null =>
  document.querySelector(`[data-part="${part}"]`);

export function get(part: string): HTMLElement {
  const element = find(part);
  expect(element, `part "${part}"`).not.toBeNull();
  return element!;
}

/** Everything that moves it, composed in the order the browser applies it. */
export function matrixOf(element: Element): DOMMatrix {
  const { rotate, scale, transform, translate } = getComputedStyle(element);
  const listed = (value: string) =>
    value === "none" ? [] : value.split(" ").map((part) => parseFloat(part));
  const [x = 0, y = 0] = listed(translate);
  const [turn = 0] = listed(rotate);
  const [wide = 1, tall = wide] = listed(scale);
  return new DOMMatrix()
    .translate(x, y)
    .rotate(turn)
    .scale(wide, tall)
    .multiply(new DOMMatrix(transform));
}

export const opacityOf = (element: Element): number =>
  Number(getComputedStyle(element).opacity);

export const pointer = (type: string, x: number, y: number, buttons = 1) =>
  new PointerEvent(type, {
    buttons,
    bubbles: true,
    button: 0,
    clientX: x,
    clientY: y,
    isPrimary: true,
    pointerId: 1,
    pointerType: "mouse",
  });
