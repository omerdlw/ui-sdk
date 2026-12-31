import {
  Accordion,
  Avatar,
  Button,
  Carousel,
  Checkbox,
  defineTheme,
  Input,
  Listbox,
  Pagination,
  RadioGroup,
  Segmented,
  segmented as spec,
  Slider,
  Switch,
  Tabs,
  UIProvider,
} from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import type { ReactNode } from "react";
import { beforeEach, expect, test, vi } from "vitest";
import { server, userEvent } from "vitest/browser";

import { find, get, pointer, render } from "../support/render";

const lenses = server.browser === "chromium";
/** There is no real pointer to capture. */
beforeEach(() => {
  vi.spyOn(Element.prototype, "setPointerCapture").mockReturnValue(undefined);
  return () => vi.restoreAllMocks();
});

const SIZES = ["xs", "sm", "md", "lg"] as const;
const items = ["One", "Two", "Three"].map((label) => ({ label, value: label }));

const page = (node: ReactNode, on = true) => (
  <UIProvider liquid={on && liquid}>{node}</UIProvider>
);
const styleOf = (part: string) => getComputedStyle(get(part));
const filterOf = (part: string) =>
  styleOf(part).getPropertyValue("backdrop-filter");
const glassOf = (part: string) =>
  Number(styleOf(part).getPropertyValue("--ui-glass-on"));
const swellOf = (part: string) => parseFloat(styleOf(part).scale) || 1;
const heightOf = (part: string) => get(part).getBoundingClientRect().height;
/** How hard and which way its lens pulls: the scale of its first displacement. */
const lensOf = (part: string) => {
  const id = /#([\w-]+)/.exec(filterOf(part))?.[1] ?? "";
  return document.getElementById(id);
};
const settled = (time = 500) =>
  new Promise((resolve) => setTimeout(resolve, time));

/** Holds the middle of `part`; `root` is told when it is let go. */
function hold(root: string, part: string) {
  const { height, width, x, y } = get(part).getBoundingClientRect();
  const at = [x + width / 2, y + height / 2] as const;
  get(part).dispatchEvent(pointer("pointerdown", ...at));
  return () => {
    get(root).dispatchEvent(pointer("pointerup", ...at, 0));
    get(root).dispatchEvent(pointer("lostpointercapture", ...at, 0));
  };
}

const segmented = (
  <Segmented aria-label="Plan" defaultValue="One" items={items} />
);

const thumbs: [string, string, string, ReactNode][] = [
  ["switch", "switch", "switch-thumb", <Switch aria-label="Sound" key="s" />],
  [
    "slider",
    "slider",
    "slider-thumb",
    <Slider aria-label="Volume" defaultValue={40} key="v" />,
  ],
  ["segmented", "segmented", "segmented-lens", segmented],
];

for (const [name, root, part, node] of thumbs)
  test(`a held ${name} thumb turns to glass and back`, async () => {
    render(page(node));
    await settled();
    expect(glassOf(part)).toBe(0);
    expect(filterOf(part)).toBe("none");
    const from = name === "segmented" ? "segmented-segment" : part;
    const solid = heightOf(name === "segmented" ? "segmented-thumb" : part);
    const release = hold(root, from);
    if (!lenses) {
      await settled();
      expect(glassOf(part)).toBe(0);
      expect(styleOf(part).scale).toBe("none");
      release();
      return;
    }
    await expect.poll(() => glassOf(part)).toBe(1);
    expect(filterOf(part)).toContain("url(");
    expect(heightOf(part)).toBeGreaterThan(solid * 1.3);
    release();
    await expect.poll(() => glassOf(part)).toBe(0);
    await expect.poll(() => filterOf(part)).toBe("none");
  });

/** What `part` looks like in every frame of `time` after `act`. */
async function framesOf(part: string, act: () => void, time: number) {
  const frames: { filter: string; glass: number }[] = [];
  act();
  const start = performance.now();
  while (performance.now() - start < time) {
    await new Promise(requestAnimationFrame);
    frames.push({ filter: filterOf(part), glass: glassOf(part) });
  }
  return frames;
}

for (const [name, root, part, node] of thumbs)
  test.runIf(lenses)(
    `the glass of a ${name} thumb fades both ways`,
    async () => {
      render(page(node));
      await settled();
      const from = name === "segmented" ? "segmented-segment" : part;
      let release: (() => void) | undefined;
      const inwards = await framesOf(
        part,
        () => {
          release = hold(root, from);
        },
        600,
      );
      const outwards = await framesOf(part, () => release?.(), 600);
      for (const frames of [inwards, outwards]) {
        const between = frames.filter(
          ({ glass }) => glass > 0.05 && glass < 0.95,
        );
        expect(between.length).toBeGreaterThan(3);
        /** The lens is there for all of it, and as strong as the thumb is glass. */
        for (const { filter, glass } of between) {
          expect(filter).toContain("url(");
          const shown = Number(/opacity\(([\d.]+)\)/.exec(filter)?.[1]);
          expect(shown).toBeCloseTo(glass, 1);
        }
      }
      await expect.poll(() => filterOf(part)).toBe("none");
    },
  );

test("the chosen page lies inside its frame, as far from every side", async () => {
  for (const shape of ["rounded", "pill"] as const)
    for (const size of SIZES) {
      const draw = render(
        page(<Pagination count={3} shape={shape} size={size} />, false),
      );
      const plain = get("pagination").offsetHeight;
      draw(page(<Pagination count={3} shape={shape} size={size} />));
      await settled(100);
      const name = `${shape} ${size}`;
      const frame = get("pagination-list").getBoundingClientRect();
      const thumb = get("pagination-thumb").getBoundingClientRect();
      const [first] = document.querySelectorAll(
        '[data-part="pagination-arrow"]',
      );
      const above = thumb.top - frame.top;
      expect(above, name).toBeGreaterThanOrEqual(2);
      expect(thumb.width, name).toBeCloseTo(thumb.height, 1);
      expect(frame.bottom - thumb.bottom, name).toBeCloseTo(above, 1);
      expect(first.getBoundingClientRect().left - frame.left, name).toBeCloseTo(
        above,
        1,
      );
      expect(get("pagination").offsetHeight, name).toBe(plain);
      draw(null);
    }
});

test.runIf(lenses)("a pressed page lifts the chosen one as glass", async () => {
  render(page(<Pagination count={5} defaultPage={2} />));
  await settled();
  const lens = "pagination-lens";
  const chosen = () => document.querySelector('[aria-current="page"]')!;
  expect(filterOf(lens)).toBe("none");
  const other = document.querySelector<HTMLElement>('[aria-label="Page 3"]')!;
  const { left, top } = other.getBoundingClientRect();
  const inks = getComputedStyle(chosen()).color;
  other.dispatchEvent(pointer("pointerdown", left + 5, top + 5));
  await expect.poll(() => glassOf(lens)).toBe(1);
  expect(filterOf(lens)).toContain("url(");
  expect(glassOf("pagination-thumb")).toBe(1);
  expect(heightOf(lens)).toBeGreaterThan(get("pagination-list").offsetHeight);
  /** Nothing solid is left under it for words in the colour of a button. */
  await settled(300);
  expect(getComputedStyle(chosen()).color).not.toBe(inks);
  other.dispatchEvent(pointer("lostpointercapture", left + 5, top + 5, 0));
  other.click();
  await expect.poll(() => chosen().textContent).toBe("3");
  await expect.poll(() => glassOf(lens)).toBe(0);
  await expect.poll(() => filterOf(lens)).toBe("none");
});

const slides = [1, 2, 3, 4].map((name) => (
  <div key={name} style={{ height: 40, width: 400 }}>
    {name}
  </div>
));
const everything = (
  <>
    <Listbox aria-label="Plan" items={items} />
    <Accordion items={[{ content: "Yes", label: "Why?", value: "why" }]} />
    <Pagination count={5} defaultPage={2} />
    <Checkbox>Yes</Checkbox>
    <Carousel aria-label="Films" dots>
      {slides}
    </Carousel>
    <Avatar name="Sofia Marino" />
  </>
);

test("what is used is glass, and what is looked at is not", async () => {
  render(page(everything));
  for (const part of [
    "listbox",
    "accordion",
    "checkbox-box",
    "carousel-arrow",
    "carousel-dots",
  ])
    await expect
      .poll(() => filterOf(part), { message: part })
      .toContain(lenses && part !== "carousel-dots" ? "url(" : "saturate(");
  for (const part of ["avatar", "carousel-slide"])
    expect(filterOf(part), part).toBe("none");
  for (const element of document.querySelectorAll("*"))
    expect(
      getComputedStyle(element).getPropertyValue("backdrop-filter"),
    ).not.toContain("blur(");
});

test("a bed bends the page behind its labels, and leaves its drop the page", async () => {
  render(
    page(
      <>
        {segmented}
        <Tabs
          aria-label="Project"
          items={[{ content: "Yes", label: "One", value: "one" }]}
        />
        <Pagination count={5} defaultPage={2} />
      </>,
    ),
  );
  for (const part of ["segmented", "tabs-list", "pagination-list"]) {
    await expect
      .poll(
        () =>
          getComputedStyle(get(part), "::before").getPropertyValue(
            "backdrop-filter",
          ),
        { message: part },
      )
      .toContain(lenses ? "url(" : "saturate(");
    expect(filterOf(part), part).toBe("none");
  }
});

test.runIf(lenses)("a drop grows by as much on every side", async () => {
  render(page(segmented));
  await settled();
  const release = hold("segmented", "segmented-segment");
  await settled();
  const drop = get("segmented-lens").getBoundingClientRect();
  const thumb = get("segmented-segment").getBoundingClientRect();
  const above = thumb.top - drop.top;
  expect(above).toBeGreaterThan(4);
  for (const side of [
    drop.bottom - thumb.bottom,
    thumb.left - drop.left,
    drop.right - thumb.right,
  ])
    expect(side).toBeCloseTo(above, 0);
  release();
});

/** Follows a drop until it is gone, and says how often it was seen half way. */
async function followed(thumb: string, lens: string) {
  let between = 0;
  await expect
    .poll(
      () => {
        const under = get(thumb).getBoundingClientRect();
        const over = get(lens).getBoundingClientRect();
        for (const side of ["x", "y", "width", "height"] as const)
          expect(over[side], `${lens} ${side}`).toBeCloseTo(under[side], 0);
        const on = glassOf(lens);
        if (on > 0 && on < 1) between += 1;
        return between > 2 && on === 0;
      },
      { interval: 16 },
    )
    .toBe(true);
}

test.runIf(lenses)("a drop and its thumb close as one body", async () => {
  const draw = render(
    page(
      <div style={{ width: 480 }}>
        <Segmented
          aria-label="Plan"
          defaultValue="One"
          items={items}
          width="full"
        />
      </div>,
    ),
  );
  await settled();
  const rest = heightOf("segmented-thumb");
  const release = hold("segmented", "segmented-segment");
  await settled();
  expect(heightOf("segmented-lens")).toBeGreaterThan(rest + 4);
  release();
  await followed("segmented-thumb", "segmented-lens");
  expect(heightOf("segmented-lens")).toBeCloseTo(rest, 0);
  draw(null);

  render(
    page(
      <Tabs
        aria-label="Project"
        items={["First of them", "Second of them"].map((label) => ({
          content: label,
          label,
          value: label,
        }))}
        variant="pill"
      />,
    ),
  );
  await settled();
  document.querySelectorAll<HTMLElement>('[role="tab"]')[1].click();
  await followed("tabs-thumb", "tabs-lens");
});

test.runIf(lenses)(
  "a drop is drawn at its size, so its ends stay round",
  async () => {
    render(
      page(
        <Segmented
          aria-label="Plan"
          defaultValue="One"
          items={items}
          shape="pill"
        />,
      ),
    );
    await settled();
    const release = hold("segmented", "segmented-segment");
    await settled();
    const drop = get("segmented-lens");
    expect(parseFloat(styleOf("segmented-lens").scale)).toBeCloseTo(1, 1);
    expect(drop.offsetHeight).toBeGreaterThan(
      get("segmented-segment").offsetHeight,
    );
    release();
  },
);

test.runIf(lenses)(
  "a round thumb swells evenly, so its ends stay round",
  async () => {
    for (const [root, part, node] of [
      ["switch", "switch-thumb", <Switch aria-label="Sound" key="s" />],
      ["slider", "slider-thumb", <Slider aria-label="Volume" key="v" />],
    ] as const) {
      const draw = render(page(node));
      await settled();
      const release = hold(root, part);
      await settled();
      /** One number: the same across and down. */
      expect(styleOf(part).scale, part).toMatch(/^[\d.]+$/);
      release();
      draw(null);
    }
  },
);

test.runIf(lenses)("a held thumb bends enough to be seen", async () => {
  for (const [root, from, part, node] of [
    [
      "switch",
      "switch-thumb",
      "switch-thumb",
      <Switch aria-label="S" key="s" />,
    ],
    [
      "slider",
      "slider-thumb",
      "slider-thumb",
      <Slider aria-label="V" key="v" />,
    ],
    ["segmented", "segmented-segment", "segmented-lens", segmented],
  ] as const) {
    const draw = render(page(node));
    await settled();
    const release = hold(root, from);
    await expect.poll(() => lensOf(part), { message: part }).not.toBeNull();
    const pull = lensOf(part)!.querySelector("feDisplacementMap")!;
    /** Half the scale is the farthest a pixel comes from. */
    expect(Number(pull.getAttribute("scale")) / 2, part).toBeGreaterThan(2.5);
    release();
    draw(null);
  }
});

/** How far the lens of `part` moves what is behind it, from its top down. */
async function shiftsOf(part: string) {
  const filter = lensOf(part)!;
  const { offsetHeight: height, offsetWidth: width } = get(part);
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "rgb(128 128 0)";
  context.fillRect(0, 0, canvas.width, canvas.height);
  /** Drawn in pieces, so that only the middle ones are stretched. */
  for (const piece of filter.querySelectorAll("feImage")) {
    const image = new Image();
    image.src = piece.getAttribute("href")!;
    await image.decode();
    const [x, y, w, h] = ["x", "y", "width", "height"].map((name) =>
      Number(piece.getAttribute(name)),
    );
    context.drawImage(image, x, y, w, h);
  }
  const pull = filter.querySelector("feDisplacementMap")!;
  const channel = "RGBA".indexOf(pull.getAttribute("yChannelSelector")!);
  const scale = Number(pull.getAttribute("scale"));
  const { data } = context.getImageData(canvas.width >> 1, 0, 1, canvas.height);
  return Array.from(
    { length: canvas.height },
    (_, y) => ((data[y * 4 + channel] - 128) / 255) * scale,
  );
}

test.runIf(lenses)("the rim of a switch mirrors its track", async () => {
  for (const size of ["sm", "md", "lg"] as const) {
    const draw = render(page(<Switch aria-label="Sound" size={size} />));
    await settled(200);
    const release = hold("switch", "switch-thumb");
    await expect.poll(() => glassOf("switch-thumb")).toBe(1);
    await expect.poll(() => lensOf("switch-thumb")).not.toBeNull();
    await settled(300);
    const track = get("switch").offsetHeight;
    const past = (heightOf("switch-thumb") - track) / 2;
    /** Room for the bend: a fifth of the track, as Apple's has. */
    expect(past / track, size).toBeGreaterThan(0.16);
    expect(past / track, size).toBeLessThan(0.22);
    const [rim, ...inner] = (await shiftsOf("switch-thumb")).map(
      (shift) => shift * swellOf("switch-thumb"),
    );
    /** The rim looks inwards, past the gap and into the track. */
    const pull = lensOf("switch-thumb")!.querySelector("feDisplacementMap")!;
    const farthest = Number(pull.getAttribute("scale")) / 2;
    expect(farthest * swellOf("switch-thumb"), size).toBeGreaterThan(past);
    expect(rim, size).toBeGreaterThan(0);
    /** Below it the page is seen from outside: the track looks smaller. */
    const middle = inner.slice(0, inner.length / 2);
    expect(Math.min(...middle), size).toBeLessThan(-past * 0.4);
    release();
    draw(null);
  }
});

test.runIf(lenses)("a drop leaves its words as large as they are", async () => {
  for (const [root, from, part, node] of [
    [
      "segmented",
      "segmented-segment",
      "segmented-lens",
      (size: (typeof SIZES)[number]) => (
        <Segmented
          aria-label="Plan"
          defaultValue="One"
          items={items}
          size={size}
        />
      ),
    ],
    [
      "pagination-page",
      "pagination-page",
      "pagination-lens",
      (size: (typeof SIZES)[number]) => <Pagination count={5} size={size} />,
    ],
  ] as const)
    for (const size of SIZES) {
      const name = `${part} ${size}`;
      const draw = render(page(node(size)));
      await settled(200);
      const label = get(from).querySelector('[data-part$="-label"]')!;
      const wide = label.getBoundingClientRect().width;
      const release = hold(root, from);
      await expect.poll(() => lensOf(part), { message: name }).not.toBeNull();
      await settled(300);
      expect(label.getBoundingClientRect().width, name).toBeCloseTo(wide, 1);
      const shifts = await shiftsOf(part);
      const half = shifts.length / 2;
      const middle = shifts.filter(
        (_, y) => Math.abs(y + 0.5 - half) < half * 0.35,
      );
      /** Less than a pixel, which no letter shows. */
      expect(Math.max(...middle.map(Math.abs)), name).toBeLessThan(0.5);
      /** At its edge it bends, and more the higher it is. */
      const most = Math.max(...shifts.map(Math.abs)) / heightOf(part);
      expect(most, name).toBeGreaterThan(0.06);
      expect(most, name).toBeLessThan(0.18);
      release();
      draw(null);
    }
});

test.runIf(lenses)("the accent goes with the drop", async () => {
  render(
    page(
      <div
        style={
          { "--ui-glass-accent": "rgb(0, 0, 255)" } as Record<string, string>
        }
      >
        {segmented}
      </div>,
    ),
  );
  await settled();
  const chosen = () =>
    getComputedStyle(document.querySelector("[data-selected]")!).color;
  expect(chosen()).toBe("rgb(0, 0, 255)");
  expect(filterOf("segmented-ink")).toBe("none");
  const release = hold("segmented", "segmented-segment");
  await expect.poll(chosen).not.toBe("rgb(0, 0, 255)");
  expect(filterOf("segmented-ink")).toContain("ui-glass-ink");
  release();
  await expect.poll(chosen).toBe("rgb(0, 0, 255)");
});

test("they keep their size", async () => {
  const all = SIZES.map((size) => (
    <div key={size}>
      <Segmented
        aria-label="Plan"
        defaultValue="One"
        items={items}
        size={size}
      />
      <Listbox aria-label="Plan" items={items} size={size} />
      <Checkbox size={size}>Yes</Checkbox>
      <RadioGroup aria-label="Plan" items={items} size={size} />
    </div>
  ));
  const sizes = () =>
    Array.from(document.querySelectorAll<HTMLElement>("[data-part]"))
      .filter(({ dataset }) => !/-(lens|ink)$/.test(dataset.part ?? ""))
      .map(
        ({ dataset, offsetHeight, offsetWidth }) =>
          `${dataset.part} ${offsetWidth}x${offsetHeight}`,
      );
  const draw = render(page(all, false));
  await settled(200);
  const before = sizes();
  draw(page(all));
  await settled(200);
  expect(sizes()).toEqual(before);
});

test("bars and their thumbs are longer in glass, and as tall", async () => {
  const bars = (
    <>
      <Switch aria-label="Sound" defaultChecked />
      <Slider aria-label="Volume" defaultValue={100} />
    </>
  );
  const box = (part: string) => get(part).getBoundingClientRect();
  const draw = render(page(bars, false));
  await settled();
  const plain = ["switch", "slider"].map(box);
  draw(page(bars));
  await settled();
  for (const [at, name] of ["switch", "slider"].entries()) {
    const root = box(name);
    const thumb = box(`${name}-thumb`);
    expect(root.height, name).toBe(plain[at]?.height);
    expect(root.width, name).toBeGreaterThan(plain[at]?.width ?? 0);
    expect(thumb.width / thumb.height, name).toBeGreaterThan(1.5);
    /** At the end of its way it is still inside. */
    expect(root.right - thumb.right, name).toBeCloseTo(
      name === "switch" ? 2 : 0,
      0,
    );
  }
});

test("no corner of glass is sharp", () => {
  render(
    page(
      <>
        {everything}
        {segmented}
        <Button>Save</Button>
        <Input aria-label="Name" />
      </>,
    ),
  );
  for (const part of ["button", "input", "segmented", "pagination-list"]) {
    const { height } = get(part).getBoundingClientRect();
    expect(parseFloat(styleOf(part).borderRadius), part).toBe(height / 2);
  }
  for (const part of ["accordion", "listbox"])
    expect(parseFloat(styleOf(part).borderRadius), part).toBe(24);
});

test("the default look has no lens part", () => {
  render(segmented);
  expect(find("segmented-lens")).toBeNull();
  expect(get("segmented").hasAttribute("data-scrolls")).toBe(false);
});

test("the smallest switch stays solid", async () => {
  render(page(<Switch aria-label="Sound" size="xs" />));
  await settled();
  const release = hold("switch", "switch-thumb");
  await settled(300);
  expect(filterOf("switch-thumb")).toBe("none");
  expect(swellOf("switch-thumb")).toBe(1);
  release();
});

test("without motion a thumb turns to glass and does not swell", async () => {
  render(page(<Switch aria-label="Sound" motion={false} />));
  await settled();
  const release = hold("switch", "switch-thumb");
  if (lenses) await expect.poll(() => glassOf("switch-thumb")).toBe(1);
  expect(swellOf("switch-thumb")).toBe(1);
  release();
});

test("a track too long still scrolls to its choice, and its thumb keeps its size", async () => {
  const many = Array.from({ length: 12 }, (_, index) => ({
    label: `Segment ${index}`,
    value: `${index}`,
  }));
  render(
    page(
      <div style={{ width: 240 }}>
        <Segmented aria-label="Part" defaultValue="11" items={many} />
      </div>,
    ),
  );
  await settled();
  expect(get("segmented").hasAttribute("data-scrolls")).toBe(true);
  expect(get("segmented").scrollLeft).toBeGreaterThan(100);
  expect(styleOf("segmented-lens").scale).toBe("none");
});

test("liquid turned off under a held thumb leaves nothing behind", async () => {
  const node = <Slider aria-label="Volume" defaultValue={40} />;
  const draw = render(page(node));
  await settled();
  const release = hold("slider", "slider-thumb");
  await settled(300);
  draw(page(node, false));
  await settled(300);
  expect(document.querySelectorAll('[style*="--_ui-glass-"]')).toHaveLength(0);
  expect(get("slider-thumb").hasAttribute("data-held")).toBe(true);
  release();
  await expect
    .poll(() => get("slider-thumb").hasAttribute("data-held"))
    .toBe(false);
});

const count = (length: number) =>
  Array.from({ length }, (_, index) => ({
    label: `Segment ${index}`,
    value: `${index}`,
  }));

test("segments that arrive later can still be scrolled to", async () => {
  const column = (length: number) =>
    page(
      <div style={{ display: "flex", flexDirection: "column", width: 260 }}>
        <Segmented aria-label="Part" defaultValue="0" items={count(length)} />
      </div>,
    );
  const draw = render(column(2));
  await settled(200);
  expect(styleOf("segmented").overflowX).toBe("visible");
  draw(column(10));
  await settled(200);
  expect(styleOf("segmented").overflowX).toBe("auto");
});

test("a product's gap counts as part of the way", async () => {
  const themes = [defineTheme(spec, { look: { root: "gap-[60px]" } })];
  render(
    page(
      <UIProvider themes={themes}>
        <div style={{ width: 330 }}>
          <Segmented aria-label="Part" defaultValue="0" items={count(3)} />
        </div>
      </UIProvider>,
    ),
  );
  await settled(200);
  expect(styleOf("segmented").overflowX).toBe("auto");
});

test("a track stays under the pointer as it was", async () => {
  render(
    page(
      <>
        <Checkbox>Yes</Checkbox>
        <Slider aria-label="Volume" />
      </>,
    ),
  );
  for (const [root, part] of [
    ["checkbox", "checkbox-box"],
    ["slider", "slider-track"],
  ] as const) {
    const before = styleOf(part).backgroundColor;
    await userEvent.hover(get(root));
    await settled(300);
    expect(get(part).hasAttribute("data-hovered"), part).toBe(true);
    const after = styleOf(part).backgroundColor;
    if (part === "slider-track") expect(after).toBe(before);
    else expect(after).not.toBe(before);
  }
});
