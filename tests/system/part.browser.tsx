import { expect, test } from "vitest";

import type { MotionProp } from "../../src/system";
import {
  defineComponent,
  Part,
  UIProvider,
  useComponent,
} from "../../src/system";
import { find, get, matrixOf, opacityOf, render } from "../support/render";

const panel = defineComponent({
  name: "panel",
  states: ["open"],
  look: {
    root: { base: "inline-block" },
    body: {},
    /* A box that is not inline is one that can be turned and moved. */
    chevron: { base: "inline-block" },
  },
  motion: {
    body: {
      enter: { opacity: 0, y: 40, spring: "smooth" },
      exit: { opacity: 0, y: 40, spring: "smooth" },
    },
    chevron: { open: { rotate: 180, spring: "smooth" } },
  },
  draw: {},
});

function Panel({
  motion,
  open,
}: {
  motion?: MotionProp<typeof panel>;
  open: boolean;
}) {
  const parts = useComponent(panel, { motion, states: { open }, variants: {} });
  return (
    <Part as="div" part="root" of={parts}>
      <Part as="i" part="chevron" of={parts}>
        v
      </Part>
      <Part as="div" part="body" of={parts} present={open}>
        Body
      </Part>
    </Part>
  );
}

const flipped = () => Math.round(matrixOf(get("panel-chevron")).a);

test("a part there from the start does not arrive", () => {
  render(<Panel open />);
  expect(opacityOf(get("panel-body"))).toBe(1);
  expect(flipped()).toBe(-1);
});

test("a part arrives from its enter pose and settles", async () => {
  const draw = render(<Panel open={false} />);
  expect(find("panel-body")).toBeNull();
  draw(<Panel open />);
  expect(opacityOf(get("panel-body"))).toBeLessThan(0.2);
  expect(matrixOf(get("panel-body")).f).toBeGreaterThan(30);
  await expect.poll(() => opacityOf(get("panel-body"))).toBe(1);
  await expect.poll(() => matrixOf(get("panel-body")).f).toBe(0);
  await expect.poll(flipped).toBe(-1);
});

test("a part leaves the page only after its exit has played", async () => {
  const draw = render(<Panel open />);
  draw(<Panel open={false} />);
  expect(find("panel-body")).not.toBeNull();
  await expect.poll(() => opacityOf(get("panel-body"))).toBeLessThan(0.9);
  await expect.poll(() => find("panel-body")).toBeNull();
});

test("a part called back while leaving stays", async () => {
  const draw = render(<Panel open />);
  draw(<Panel open={false} />);
  await expect.poll(() => opacityOf(get("panel-body"))).toBeLessThan(0.9);
  const body = get("panel-body");
  draw(<Panel open />);
  await expect.poll(() => opacityOf(body)).toBeGreaterThan(0.99);
  await new Promise((resolve) => setTimeout(resolve, 700));
  expect(get("panel-body")).toBe(body);
});

test("with motion off it changes at once and still leaves", async () => {
  const draw = render(<Panel motion={false} open={false} />);
  draw(<Panel motion={false} open />);
  expect(opacityOf(get("panel-body"))).toBe(1);
  draw(<Panel motion={false} open={false} />);
  await expect.poll(() => find("panel-body"), { timeout: 200 }).toBeNull();
});

test("tempo reaches every part below the provider", async () => {
  const at = (open: boolean) => (
    <UIProvider tempo={20}>
      <Panel open={open} />
    </UIProvider>
  );
  const draw = render(at(false));
  draw(at(true));
  await new Promise((resolve) => setTimeout(resolve, 600));
  expect(opacityOf(get("panel-body"))).toBeLessThan(0.9);
});

const angle = (element: Element) => {
  const { a, b } = matrixOf(element);
  return (Math.atan2(b, a) * 180) / Math.PI;
};

test("a part that arrives tilted goes straight to rest", async () => {
  const at = (open: boolean) => (
    <Panel
      motion={{ body: { enter: { rotate: -10, scale: 0.9 } } }}
      open={open}
    />
  );
  const draw = render(at(false));
  draw(at(true));
  const body = get("panel-body");
  await new Promise(requestAnimationFrame);
  expect(angle(body)).toBeLessThan(-5);
  for (let frame = 0; frame < 20; frame += 1) {
    expect(angle(body)).toBeGreaterThan(-10.5);
    expect(angle(body)).toBeLessThan(0.5);
    await new Promise(requestAnimationFrame);
  }
});

test("a pose held from the start survives a gesture on another channel", async () => {
  function Card({ pressed }: { pressed: boolean }) {
    const parts = useComponent(panel, {
      motion: { chevron: { open: { x: 30 }, press: { scale: 0.5 } } },
      states: { open: true },
      variants: {},
    });
    return (
      <Part as="i" part="chevron" of={parts} pressed={pressed}>
        v
      </Part>
    );
  }
  const draw = render(<Card pressed={false} />);
  draw(<Card pressed />);
  await expect
    .poll(() => matrixOf(get("panel-chevron")).a)
    .toBeCloseTo(-0.5, 2);
  expect(matrixOf(get("panel-chevron")).e).toBeCloseTo(30, 1);
});

test("every press and release is drawn in small steps, not only the first", async () => {
  function Key({ pressed }: { pressed: boolean }) {
    const parts = useComponent(panel, {
      motion: {
        chevron: {
          open: false,
          press: { scale: 0.5, spring: { bounce: 0, duration: 0.4 } },
        },
      },
      variants: {},
    });
    return (
      <Part as="i" part="chevron" of={parts} pressed={pressed}>
        v
      </Part>
    );
  }
  const draw = render(<Key pressed={false} />);
  const scale = () => matrixOf(get("panel-chevron")).a;
  for (const pressed of [true, false, true, false]) {
    draw(<Key pressed={pressed} />);
    const between = new Set<number>();
    const goal = pressed ? 0.5 : 1;
    await expect
      .poll(
        () => {
          const now = scale();
          if (now > 0.52 && now < 0.98) between.add(now);
          return Math.abs(now - goal);
        },
        { interval: 10 },
      )
      .toBeLessThan(0.005);
    expect(between.size).toBeGreaterThan(4);
  }
});

test("let go just as it settles, a part never sinks further first", async () => {
  function Key({ pressed }: { pressed: boolean }) {
    const parts = useComponent(panel, {
      motion: { chevron: { open: false, press: { scale: 0.5 } } },
      variants: {},
    });
    return (
      <Part as="i" part="chevron" of={parts} pressed={pressed}>
        v
      </Part>
    );
  }
  const draw = render(<Key pressed={false} />);
  const scale = () => matrixOf(get("panel-chevron")).a;
  for (let after = 0; after < 5; after += 1) {
    draw(<Key pressed />);
    await expect.poll(scale, { interval: 1 }).toBe(0.5);
    for (let frame = 0; frame < after; frame += 1)
      await new Promise(requestAnimationFrame);
    draw(<Key pressed={false} />);
    let lowest = 1;
    await expect
      .poll(
        () => {
          lowest = Math.min(lowest, scale());
          return scale();
        },
        { interval: 1 },
      )
      .toBe(1);
    expect(lowest).toBeGreaterThan(0.495);
  }
});

/* A theme can change while a part is in a pose, such as glass turned on by the
   very press that shrank a thumb. */
test("motion taken away puts the part back to rest", async () => {
  const draw = render(<Panel open />);
  await expect.poll(flipped).toBe(-1);
  draw(<Panel motion={{ chevron: { open: false } }} open />);
  await expect.poll(flipped).toBe(1);
});

test("a pose that moves a placed part adds to its place", async () => {
  function Spot({ pressed }: { pressed: boolean }) {
    const parts = useComponent(panel, {
      motion: { chevron: { open: false, press: { y: 3 } } },
      variants: {},
    });
    return (
      <div style={{ position: "relative" }}>
        <Part
          as="i"
          part="chevron"
          of={parts}
          place={{ at: "one", height: 10, width: 10, x: 40, y: 20 }}
          pressed={pressed}
        />
      </div>
    );
  }
  const draw = render(<Spot pressed={false} />);
  const corner = () => {
    const part = get("panel-chevron").getBoundingClientRect();
    const frame = get("panel-chevron").parentElement!.getBoundingClientRect();
    return [part.left - frame.left, part.top - frame.top];
  };
  expect(corner()).toEqual([40, 20]);
  draw(<Spot pressed />);
  await expect.poll(() => corner()[1]).toBeCloseTo(23, 1);
  expect(corner()[0]).toBeCloseTo(40, 1);
});

test("a part says when it is moved or sized away from rest", async () => {
  function Key({ pressed }: { pressed: boolean }) {
    const parts = useComponent(panel, {
      motion: { chevron: { open: false, press: { scale: 0.5 } } },
      variants: {},
    });
    return (
      <Part as="i" part="chevron" of={parts} pressed={pressed}>
        v
      </Part>
    );
  }
  const draw = render(<Key pressed={false} />);
  const posed = () => get("panel-chevron").hasAttribute("data-ui-posed");
  expect(posed()).toBe(false);
  draw(<Key pressed />);
  expect(posed()).toBe(true);
  draw(<Key pressed={false} />);
  expect(posed()).toBe(true);
  await expect.poll(posed).toBe(false);
});
