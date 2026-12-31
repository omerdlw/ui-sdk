import { defineTheme, Image, image, UIProvider } from "@omerdlw/ui-sdk";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";

import { BROKEN, known, picture } from "../support/pictures";
import { find, get, opacityOf, render } from "../support/render";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("fades in once it has loaded, over a placeholder that then leaves", async () => {
  render(
    <Image
      alt="A field"
      motion={{ picture: { loading: { spring: "heavy" } } }}
      priority
      src={picture()}
    />,
  );
  expect(opacityOf(get("image-picture"))).toBe(0);
  expect(find("image-placeholder")).not.toBeNull();
  await expect
    .poll(() => opacityOf(get("image-picture")), { interval: 5 })
    .toBeGreaterThan(0.02);
  expect(opacityOf(get("image-picture"))).toBeLessThan(1);
  await expect
    .poll(() => opacityOf(get("image-picture")), { timeout: 4000 })
    .toBe(1);
  await expect.poll(() => find("image-placeholder")).toBeNull();
});

test("without a picture, or with a broken one, the fallback keeps the name", async () => {
  const onError = vi.fn();
  const draw = render(<Image alt="A field" ratio={2} src={null} />);
  await expect
    .element(page.getByRole("img", { name: "A field" }))
    .toBeVisible();
  expect(find("image-picture")).toBeNull();
  draw(
    <Image
      alt="A field"
      fallback="Gone"
      ratio={2}
      onError={onError}
      priority
      src={BROKEN}
    />,
  );
  await expect.poll(() => find("image-fallback")?.textContent).toBe("Gone");
  await expect.poll(() => onError.mock.calls.length).toBe(1);
  expect(get("image").dataset.failed).toBe("");
  await expect
    .element(page.getByRole("img", { name: "A field" }))
    .toBeVisible();
});

test("holds its place before there is anything to see", () => {
  const draw = render(
    <div style={{ width: 300 }}>
      <Image alt="" ratio={1.5} />
    </div>,
  );
  expect(get("image").getBoundingClientRect().height).toBeCloseTo(200, 0);
  draw(
    <div style={{ width: 300 }}>
      <Image alt="" height={300} priority src={picture()} width={900} />
    </div>,
  );
  expect(get("image").getBoundingClientRect().height).toBeCloseTo(100, 0);
  expect(get("image-picture").getBoundingClientRect().width).toBeGreaterThan(
    299,
  );
});

test("a theme changes how it arrives and what stands in for it", () => {
  render(
    <UIProvider
      themes={[
        defineTheme(image, {
          draw: { fallback: () => <b>none</b> },
          look: { root: "rounded-none" },
        }),
      ]}
    >
      <Image alt="" />
    </UIProvider>,
  );
  expect(get("image-fallback").textContent).toBe("none");
  expect(getComputedStyle(get("image")).borderRadius).toBe("0px");
});

test("server markup shows the picture at once and hydrates in peace", async () => {
  const src = await known(picture());
  const tree = <Image alt="A field" priority src={src} />;
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(tree);
  expect(opacityOf(get("image-picture"))).toBe(1);
  const consoleError = vi.spyOn(console, "error");
  const root = hydrateRoot(host, tree);
  for (let frame = 0; frame < 12; frame += 1) {
    await wait(16);
    expect(opacityOf(get("image-picture"))).toBe(1);
  }
  await expect.poll(() => find("image-placeholder")).toBeNull();
  expect(consoleError).not.toHaveBeenCalled();
  root.unmount();
  host.remove();
});

test("one that broke before the page woke up still falls back", async () => {
  const tree = <Image alt="A field" priority src={BROKEN} />;
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(tree);
  await wait(100);
  const root = hydrateRoot(host, tree);
  await expect.poll(() => find("image-fallback")).not.toBeNull();
  root.unmount();
  host.remove();
});

test("a framework lends its server, for one picture or for all", () => {
  const srcOf = () => get("image-picture").getAttribute("src");
  const setOf = () => get("image-picture").getAttribute("srcset");
  const draw = render(<Image alt="" ratio={1} src="/a.jpg" />);
  expect([srcOf(), setOf()]).toEqual(["/a.jpg", null]);
  draw(<Image alt="" framework="next" ratio={1} src="/a.jpg" />);
  expect(srcOf()).toMatch(/^\/_next\/image\?url=%2Fa\.jpg&w=3840/);
  expect(get("image-picture").getAttribute("sizes")).toBe("auto, 100vw");
  draw(
    <UIProvider framework="vite">
      <Image alt="" height={50} src="/a.jpg" width={100} />
    </UIProvider>,
  );
  expect(setOf()).toMatch(/^\/_image\?url=%2Fa\.jpg&w=128&q=75 1x/);
  draw(
    <UIProvider framework="vite">
      <Image alt="" ratio={1} src="/a.jpg" srcSet="/b.jpg 2x" />
    </UIProvider>,
  );
  expect([srcOf(), setOf()]).toEqual(["/a.jpg", "/b.jpg 2x"]);
});

test("an imported picture brings its own ratio and preview", () => {
  render(
    <div style={{ width: 200 }}>
      <Image
        alt=""
        src={{ blurDataURL: picture(), height: 50, src: "/a.jpg", width: 100 }}
      />
    </div>,
  );
  expect(get("image").getBoundingClientRect().height).toBeCloseTo(100, 0);
  expect(get("image-placeholder").querySelector("img")).not.toBeNull();
});
