import { Carousel, type CarouselProps } from "@omerdlw/ui-sdk";
import { useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const cards = (count: number) =>
  Array.from({ length: count }, (_, at) => (
    <a className="block h-20" href={`#${at}`} key={at}>
      Card {at + 1}
    </a>
  ));

const Films = ({ children = cards(8), ...props }: Partial<CarouselProps>) => (
  <div style={{ width: 632 }}>
    <Carousel aria-label="Films" perView={3} {...props}>
      {children}
    </Carousel>
  </div>
);

const button = (name: string) => page.getByRole("button", { name });
const slides = () =>
  Array.from(
    document.querySelectorAll<HTMLElement>('[data-part="carousel-slide"]'),
  );
const inSight = () =>
  slides().flatMap((slide, at) =>
    slide.dataset.outside === undefined ? [at] : [],
  );

beforeEach(() => page.viewport(800, 600));

test("fits as many as asked, and turns by what was cut off", async () => {
  render(<Films />);
  expect(inSight()).toEqual([0, 1, 2]);
  expect(find("carousel-arrow")?.dataset.side).toBe("next");
  await button("Next").click();
  await expect.poll(inSight).toEqual([3, 4, 5]);
  await button("Next").click();
  await expect.poll(inSight).toEqual([5, 6, 7]);
  await button("Previous").click();
  await expect.poll(inSight).toEqual([2, 3, 4]);
});

test("an arrow leaves at the end, unless the keyboard is on it", async () => {
  render(<Films perView={4} />);
  const next = button("Next");
  await next.click();
  await expect.poll(() => next.elements()).toHaveLength(0);

  render(<Films perView={4} />);
  await userEvent.keyboard("{Tab}");
  get("carousel-arrow").focus();
  await userEvent.keyboard("{Enter}");
  await expect.poll(inSight).toEqual([4, 5, 6, 7]);
  await wait(400);
  expect(document.activeElement).toBe(next.element());
  expect(next.element().getAttribute("aria-disabled")).toBe("true");
});

test("arrow keys go slide by slide and take the focus along", async () => {
  const onChange = vi.fn();
  render(<Films onChange={onChange} />);
  get("carousel-track").focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(onChange).toHaveBeenLastCalledWith(1);
  const links = document.querySelectorAll("a");
  links[1].focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(links[2]);
  await userEvent.keyboard("{End}");
  expect(document.activeElement).toBe(links[7]);
  await expect.poll(inSight).toEqual([5, 6, 7]);
});

test("the app can hold the index, and hears of a trip once", async () => {
  const onChange = vi.fn();
  function Held() {
    const [index, setIndex] = useState(0);
    return (
      <>
        <button onClick={() => setIndex(4)}>Fifth</button>
        <Films
          index={index}
          onChange={(next) => {
            onChange(next);
            setIndex(next);
          }}
        />
      </>
    );
  }
  render(<Held />);
  await button("Fifth").click();
  await expect.poll(inSight).toEqual([4, 5, 6]);
  await wait(300);
  expect(onChange).not.toHaveBeenCalled();
  await button("Previous").click();
  await expect.poll(inSight).toEqual([1, 2, 3]);
  await wait(300);
  expect(onChange.mock.calls).toEqual([[1]]);
});

test("a dot per resting place, and one of them is the current", async () => {
  render(<Films dots />);
  await expect
    .poll(() => document.querySelectorAll('[data-part="carousel-dot"]').length)
    .toBe(6);
  await button("Go to slide 4").click();
  await expect.poll(inSight).toEqual([3, 4, 5]);
  await expect
    .element(button("Go to slide 4"))
    .toHaveAttribute("aria-current", "true");
});

test("asks for more near the end, and again when more has come", async () => {
  const onNearEnd = vi.fn();
  const draw = render(<Films onNearEnd={onNearEnd}>{cards(12)}</Films>);
  await wait(50);
  expect(onNearEnd).not.toHaveBeenCalled();
  await button("Next").click();
  await button("Next").click();
  await expect.poll(inSight).toEqual([6, 7, 8]);
  expect(onNearEnd).toHaveBeenCalledOnce();
  draw(<Films onNearEnd={onNearEnd}>{cards(14)}</Films>);
  await expect.poll(() => onNearEnd.mock.calls.length).toBe(2);
  expect(inSight()).toEqual([6, 7, 8]);
});

test("a drag that starts on a link moves the track and opens nothing", async () => {
  render(<Films />);
  const link = document.querySelectorAll("a")[2];
  const opened = vi.fn((event: MouseEvent) => event.preventDefault());
  link.addEventListener("click", opened);
  await userEvent.dragAndDrop(link, document.querySelector("a")!);
  await expect.poll(() => inSight()[0]).toBeGreaterThan(0);
  expect(opened).not.toHaveBeenCalled();
});

test("right to left it starts on the right and turns to the left", async () => {
  render(
    <div dir="rtl">
      <Films />
    </div>,
  );
  expect(inSight()).toEqual([0, 1, 2]);
  await button("Next").click();
  await expect.poll(inSight).toEqual([3, 4, 5]);
  expect(get("carousel-track").scrollLeft).toBeLessThan(0);
});

test("few slides need no controls", async () => {
  render(<Films dots>{cards(2)}</Films>);
  await wait(50);
  expect(find("carousel-arrow")).toBeNull();
  expect(find("carousel-dots")).toBeNull();
});

test("server markup holds every slide and hydrates without a mismatch", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(<Films dots />);
  expect(slides()).toHaveLength(8);
  const consoleError = vi.spyOn(console, "error");
  const root = hydrateRoot(host, <Films dots />);
  await expect.poll(() => find("carousel-arrow")).not.toBeNull();
  expect(consoleError).not.toHaveBeenCalled();
  root.unmount();
  host.remove();
});

test("its sides take the corners of the slides, whatever they are", async () => {
  const radiusOf = () =>
    /A\s*([\d.]+)/.exec(getComputedStyle(get("carousel-track")).clipPath)?.[1];
  const framed = (radius: number) =>
    Array.from({ length: 6 }, (_, at) => (
      <figure key={`${radius}-${at}`}>
        <div style={{ borderRadius: radius, height: 80, overflow: "hidden" }} />
        <figcaption>Card {at}</figcaption>
      </figure>
    ));
  const draw = render(<Films perView={2.5}>{framed(20)}</Films>);
  await expect.poll(radiusOf).toBe("20");
  draw(<Films perView={2.5}>{framed(8)}</Films>);
  await expect.poll(radiusOf).toBe("8");
  draw(<Films perView={2.5}>{framed(999)}</Films>);
  await expect.poll(radiusOf).toBe("40");
});

test("the keyboard opens the cut, so its ring is whole", async () => {
  render(<Films />);
  await userEvent.keyboard("{Tab}");
  document.querySelector("a")!.focus();
  expect(getComputedStyle(get("carousel-track")).clipPath).toBe("none");
});
