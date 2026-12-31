import { Select, type SelectProps, UIProvider } from "@omerdlw/ui-sdk";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import { find, get, render } from "../support/render";
import { contrast } from "../support/themes";

const ITEMS = [
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
  { disabled: true, label: "Closest", value: "closest" },
  { label: "Popular", value: "popular" },
] as const;
type Value = (typeof ITEMS)[number]["value"];

const Sort = (props: Partial<SelectProps<Value>>) => (
  <Select aria-label="Sort" items={ITEMS} placeholder="Choose" {...props} />
);

const MANY = Array.from({ length: 40 }, (_, index) => ({
  label: `Row ${index + 1}`,
  value: `row-${index + 1}`,
}));

const trigger = () => page.getByRole("combobox", { name: "Sort" });
const option = (value: string) =>
  document.querySelector<HTMLElement>(
    `[role="option"][data-value="${value}"]`,
  )!;
const active = () =>
  document.getElementById(
    get("select").getAttribute("aria-activedescendant") ?? "none",
  )?.dataset.value;
const shown = () => get("select-value").textContent;
const closed = () => expect.poll(() => find("select-popup")).toBeNull();
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("a click opens it, a click chooses, and focus never leaves it", async () => {
  const onChange = vi.fn();
  render(<Sort onChange={onChange} />);
  expect(shown()).toBe("Choose");
  await trigger().click();
  await expect.element(trigger()).toHaveAttribute("aria-expanded", "true");
  await expect
    .element(page.getByRole("listbox", { name: "Sort" }))
    .toBeVisible();
  await page.getByRole("option", { name: "Oldest" }).click();
  await closed();
  expect(shown()).toBe("Oldest");
  expect(onChange).toHaveBeenCalledExactlyOnceWith("oldest");
  await expect.element(trigger()).toHaveFocus();
  expect(get("select").dataset.focused).toBeUndefined();
});

test("the keyboard opens, moves past the disabled, stops at the ends and chooses", async () => {
  render(<Sort defaultValue="oldest" />);
  get("select").focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(active).toBe("oldest");
  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(active).toBe("popular");
  await userEvent.keyboard("{ArrowDown}");
  await wait(30);
  expect(active()).toBe("popular");
  await userEvent.keyboard("{Home}");
  await expect.poll(active).toBe("newest");
  await userEvent.keyboard("{Enter}");
  await closed();
  expect(shown()).toBe("Newest");
});

test("Space opens and chooses, once each", async () => {
  render(<Sort />);
  get("select").focus();
  await userEvent.keyboard(" ");
  await expect.poll(active).toBe("newest");
  await wait(50);
  expect(get("select").getAttribute("aria-expanded")).toBe("true");
  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard(" ");
  await closed();
  expect(shown()).toBe("Oldest");
});

test("Escape closes it alone and changes nothing", async () => {
  const onKeyDown = vi.fn();
  render(
    <div onKeyDown={onKeyDown}>
      <Sort defaultValue="newest" />
    </div>,
  );
  get("select").focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(active).toBe("newest");
  await userEvent.keyboard("{ArrowDown}");
  onKeyDown.mockClear();
  await userEvent.keyboard("{Escape}");
  await closed();
  expect(shown()).toBe("Newest");
  expect(onKeyDown).not.toHaveBeenCalled();
  await userEvent.keyboard("{Escape}");
  expect(onKeyDown).toHaveBeenCalledTimes(1);
});

test("typing finds an option", async () => {
  render(<Sort />);
  get("select").focus();
  await userEvent.keyboard("po");
  await expect.poll(active).toBe("popular");
});

test("a press outside, or on it again, closes it", async () => {
  render(
    <div>
      <p style={{ marginTop: 300 }}>Outside</p>
      <Sort />
    </div>,
  );
  await trigger().click();
  await expect.poll(() => find("select-popup")).not.toBeNull();
  await trigger().click();
  await closed();
  await trigger().click();
  await page.getByText("Outside").click();
  await closed();
});

test("a disabled option cannot be taken", async () => {
  const onChange = vi.fn();
  render(<Sort onChange={onChange} />);
  await trigger().click();
  await expect.poll(() => find("select-popup")).not.toBeNull();
  option("closest").click();
  await wait(50);
  expect(onChange).not.toHaveBeenCalled();
  expect(find("select-popup")).not.toBeNull();
});

test("a long list fits the screen and scrolls to the choice and the keys", async () => {
  render(
    <Select
      aria-label="Sort"
      defaultValue="row-30"
      items={MANY}
      motion={false}
    />,
  );
  await trigger().click();
  const inside = (value: string) => {
    const list = get("select-list").getBoundingClientRect();
    const row = option(value).getBoundingClientRect();
    return row.top >= list.top - 1 && row.bottom <= list.bottom + 1;
  };
  await expect.poll(() => inside("row-30")).toBe(true);
  const popup = get("select-popup").getBoundingClientRect();
  expect(popup.bottom).toBeLessThanOrEqual(window.innerHeight);
  expect(popup.width).toBeGreaterThanOrEqual(get("select").offsetWidth - 1);
  await userEvent.keyboard("{End}");
  await expect.poll(() => inside("row-40")).toBe(true);
  await expect
    .poll(() =>
      Math.abs(
        get("select-highlight").getBoundingClientRect().top -
          option("row-40").getBoundingClientRect().top,
      ),
    )
    .toBeLessThan(1);
});

test("it opens over everything, out of a clipped and transformed box, and follows it", async () => {
  render(
    <div style={{ height: 60, overflow: "auto", transform: "scale(1)" }}>
      <Sort motion={false} />
      <div style={{ height: 400 }} />
    </div>,
  );
  await trigger().click();
  await expect.poll(() => find("select-popup")).not.toBeNull();
  const offset = () =>
    get("select-popup").getBoundingClientRect().top -
    get("select").getBoundingClientRect().bottom;
  await expect.poll(offset).toBeCloseTo(6, 0);
  const { left, top } = option("popular").getBoundingClientRect();
  expect(
    option("popular").contains(document.elementFromPoint(left + 20, top + 10)),
  ).toBe(true);
  get("select").parentElement!.scrollTop = 15;
  await expect.poll(offset).toBeCloseTo(6, 0);
});

test("a form gets the choice", async () => {
  render(
    <form>
      <Sort defaultValue="oldest" name="sort" />
    </form>,
  );
  const sent = () => new FormData(document.querySelector("form")!).get("sort");
  expect(sent()).toBe("oldest");
  await trigger().click();
  await page.getByRole("option", { name: "Popular" }).click();
  await expect.poll(sent).toBe("popular");
});

test("a product's theme changes the popup's look", async () => {
  render(
    <UIProvider themes={contrast}>
      <Sort />
    </UIProvider>,
  );
  await trigger().click();
  await expect.poll(() => find("select-popup")).not.toBeNull();
  expect(getComputedStyle(get("select-popup")).borderRadius).toBe("0px");
});

test("server markup hydrates without a mismatch", async () => {
  const element = <Sort defaultValue="oldest" />;
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(element);
  expect(shown()).toBe("Oldest");
  const onRecoverableError = vi.fn();
  const consoleError = vi.spyOn(console, "error");
  const root = hydrateRoot(host, element, { onRecoverableError });
  await wait(100);
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(consoleError).not.toHaveBeenCalled();
  root.unmount();
  host.remove();
});

const CITIES = [
  { label: "Ankara", value: "ankara" },
  { label: "İstanbul", value: "istanbul" },
  { disabled: true, label: "İzmir", value: "izmir" },
  { label: "Isparta", value: "isparta" },
] as const;
const opened = () => expect.poll(() => find("select-popup")).not.toBeNull();
const rows = () =>
  [...document.querySelectorAll<HTMLElement>('[role="option"]')].map(
    ({ dataset }) => dataset.value,
  );
const searchBox = () => get("select-input") as HTMLInputElement;

test("many: it stays open, gives an array in the list's order and takes back", async () => {
  const onChange = vi.fn();
  render(
    <form>
      <Select
        aria-label="Sort"
        items={CITIES}
        multiple
        name="city"
        onChange={onChange}
        placeholder="Choose"
      />
    </form>,
  );
  const sent = () =>
    new FormData(document.querySelector("form")!).getAll("city");
  expect(shown()).toBe("Choose");
  expect(sent()).toEqual([]);
  await trigger().click();
  await opened();
  expect(get("select-list").getAttribute("aria-multiselectable")).toBe("true");
  await page.getByRole("option", { name: "Isparta" }).click();
  await page.getByRole("option", { name: "Ankara" }).click();
  expect(onChange).toHaveBeenLastCalledWith(["ankara", "isparta"]);
  expect(shown()).toBe("Ankara, Isparta");
  expect(sent()).toEqual(["ankara", "isparta"]);
  await page.getByRole("option", { name: "Isparta" }).click();
  expect(onChange).toHaveBeenLastCalledWith(["ankara"]);
  expect(get("select").getAttribute("aria-expanded")).toBe("true");
  await userEvent.keyboard("{Escape}");
  await closed();
});

test("many: the keys choose, Tab only leaves, a disabled choice stays", async () => {
  const onChange = vi.fn();
  render(
    <>
      <Select
        aria-label="Sort"
        defaultValue={["izmir"]}
        items={CITIES}
        multiple
        onChange={onChange}
      />
      <button>After</button>
    </>,
  );
  get("select").focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(active).toBe("ankara");
  await userEvent.keyboard("{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(["ankara", "izmir"]);
  await userEvent.keyboard("{ArrowDown} ");
  expect(onChange).toHaveBeenLastCalledWith(["ankara", "istanbul", "izmir"]);
  await userEvent.keyboard("{ArrowDown}{Tab}");
  await closed();
  expect(onChange).toHaveBeenCalledTimes(2);
});

test("many: names that do not fit are counted, and still read out", async () => {
  const draw = (width: number) => (
    <div style={{ width }}>
      <Select
        aria-label="Sort"
        defaultValue={["ankara", "istanbul", "izmir", "isparta"]}
        items={CITIES}
        multiple
        width="full"
      />
    </div>
  );
  const redraw = render(draw(220));
  await expect
    .poll(() => find("select-count")?.textContent)
    .toMatch(/^\+[12]$/);
  expect(get("select-names").textContent).toBe(
    "Ankara, İstanbul, İzmir, Isparta",
  );
  const root = get("select").getBoundingClientRect();
  expect(get("select-chevron").getBoundingClientRect().right).toBeLessThan(
    root.right,
  );
  redraw(draw(600));
  await expect.poll(() => find("select-count")).toBeNull();
  redraw(draw(110));
  await expect.poll(() => find("select-count")?.textContent).toBe("+3");
});

test("searching narrows the list, Enter chooses, focus returns, the search is forgotten", async () => {
  const onChange = vi.fn();
  const onSubmit = vi.fn();
  const onForm = vi.fn();
  render(
    <form onChange={onForm} onSubmit={onSubmit}>
      <Select aria-label="Sort" items={CITIES} onChange={onChange} searchable />
    </form>,
  );
  await trigger().click();
  await expect.poll(() => document.activeElement).toBe(searchBox());
  const { width } = get("select-popup").getBoundingClientRect();
  await userEvent.keyboard("ist");
  await expect.poll(rows).toEqual(["istanbul"]);
  expect(
    document.getElementById(
      searchBox().getAttribute("aria-activedescendant") ?? "",
    )?.dataset.value,
  ).toBe("istanbul");
  await expect
    .poll(() => get("select-popup").getBoundingClientRect().width)
    .toBeGreaterThanOrEqual(width - 1);
  await userEvent.keyboard("{Enter}");
  await closed();
  expect(onChange).toHaveBeenCalledExactlyOnceWith("istanbul");
  expect(onSubmit).not.toHaveBeenCalled();
  expect(onForm).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(get("select"));

  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(rows).toHaveLength(4);
  expect(searchBox().value).toBe("");
});

test("searching says when nothing is found, and Escape gives focus back", async () => {
  const onKeyDown = vi.fn();
  render(
    <div onKeyDown={onKeyDown}>
      <Select
        aria-label="Sort"
        items={CITIES}
        labels={{ empty: "Sonuç yok", search: "Ara" }}
        searchable
      />
    </div>,
  );
  get("select").focus();
  await userEvent.keyboard("z");
  await expect.poll(rows).toEqual(["izmir"]);
  await expect.poll(() => document.activeElement).toBe(searchBox());
  await userEvent.keyboard("zz");
  await expect.element(page.getByText("Sonuç yok")).toBeVisible();
  expect(searchBox().value).toBe("zzz");
  expect(searchBox().placeholder).toBe("Ara");
  onKeyDown.mockClear();
  await userEvent.keyboard("{Enter}{Escape}");
  await closed();
  expect(onKeyDown).toHaveBeenCalledTimes(1);
  expect(document.activeElement).toBe(get("select"));
});

test("searching: the button and a press outside close it, Tab goes on", async () => {
  render(
    <div>
      <p style={{ marginTop: 300 }}>Outside</p>
      <Select aria-label="Sort" items={CITIES} searchable />
      <input aria-label="After" />
    </div>,
  );
  await trigger().click();
  await opened();
  await trigger().click();
  await closed();
  await wait(50);
  expect(find("select-popup")).toBeNull();
  await trigger().click();
  await page.getByText("Outside").click();
  await closed();
  await trigger().click();
  await expect.poll(() => document.activeElement).toBe(searchBox());
  await userEvent.keyboard("{Tab}");
  await closed();
  expect(shown()).toBe("Ankara");
  await expect
    .element(page.getByRole("textbox", { name: "After" }))
    .toHaveFocus();
});

test("many with a search: the search stays while choosing", async () => {
  const onChange = vi.fn();
  render(
    <Select
      aria-label="Sort"
      items={CITIES}
      multiple
      onChange={onChange}
      searchable
    />,
  );
  await trigger().click();
  await userEvent.keyboard("is{Enter}{ArrowDown}{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(["istanbul", "isparta"]);
  expect(searchBox().value).toBe("is");
  await page.getByRole("option", { name: "İstanbul" }).click();
  expect(onChange).toHaveBeenLastCalledWith(["isparta"]);
  expect(document.activeElement).toBe(searchBox());
});

test("a long searched list scrolls to the keys", async () => {
  render(<Select aria-label="Sort" items={MANY} motion={false} searchable />);
  await trigger().click();
  await userEvent.keyboard("3{ArrowUp}");
  for (let i = 0; i < 12; i += 1) await userEvent.keyboard("{ArrowDown}");
  const last = rows().at(-1)!;
  await expect
    .poll(() => {
      const list = get("select-list").getBoundingClientRect();
      return option(last).getBoundingClientRect().bottom - list.bottom;
    })
    .toBeLessThanOrEqual(1);
});

test("choosing the same option again tells nobody", async () => {
  const onChange = vi.fn();
  render(<Sort defaultValue="oldest" onChange={onChange} />);
  await trigger().click();
  await page.getByRole("option", { name: "Oldest" }).click();
  await closed();
  expect(onChange).not.toHaveBeenCalled();
});

const PLACES = [
  { label: "Anywhere", value: "any" },
  {
    label: "Europe",
    items: [
      { description: "Lira", label: "Türkiye", value: "tr" },
      { description: "Euro", label: "Spain", value: "es" },
    ],
  },
  {
    label: "Asia",
    items: [{ description: "Yen", label: "Japan", value: "jp" }],
  },
] as const;

test("groups name their options, the keys pass from one to the next", async () => {
  render(<Select aria-label="Sort" defaultValue="es" items={PLACES} />);
  expect(shown()).toBe("Spain");
  await trigger().click();
  const europe = page.getByRole("group", { name: "Europe" });
  await expect.element(europe).toBeVisible();
  expect(europe.element().querySelectorAll('[role="option"]')).toHaveLength(2);
  await expect
    .element(page.getByRole("option", { name: /Japan.*Yen/ }))
    .toBeVisible();
  await userEvent.keyboard("{ArrowDown}");
  await expect.poll(active).toBe("jp");
  await userEvent.keyboard("{Home}{ArrowDown}");
  await expect.poll(active).toBe("tr");
  await expect
    .poll(() =>
      Math.abs(
        get("select-highlight").getBoundingClientRect().height -
          option("tr").getBoundingClientRect().height,
      ),
    )
    .toBeLessThan(1);
});

test("the search looks in descriptions, and a group with nothing left goes", async () => {
  render(<Select aria-label="Sort" items={PLACES} searchable />);
  await trigger().click();
  await userEvent.keyboard("yen");
  await expect
    .poll(() => document.querySelectorAll('[role="option"]').length)
    .toBe(1);
  expect(document.querySelectorAll('[role="group"]')).toHaveLength(1);
  await userEvent.keyboard("{Enter}");
  await closed();
  expect(shown()).toBe("Japan");
});

const PEOPLE = [
  { label: "Sofia", value: "1" },
  { label: "Daniel", value: "2" },
  { label: "Mei", value: "3" },
];
const found = () =>
  [...document.querySelectorAll('[role="option"]')].map(
    ({ textContent }) => textContent,
  );
const findPeople = (query: string) =>
  PEOPLE.filter(({ label }) => label.toLowerCase().includes(query));

test("asking: it opens with what an empty search finds, and waits for the last letter", async () => {
  const search = vi.fn((query: string) => Promise.resolve(findPeople(query)));
  const onChange = vi.fn();
  render(<Select aria-label="Sort" onChange={onChange} search={search} />);
  expect(search).not.toHaveBeenCalled();
  await trigger().click();
  await expect.poll(found).toEqual(["Sofia", "Daniel", "Mei"]);
  await userEvent.keyboard("mei");
  await expect.poll(found).toEqual(["Mei"]);
  expect(search.mock.calls.map(([query]) => query)).toEqual(["", "mei"]);
  await userEvent.keyboard("{Enter}");
  await closed();
  expect(onChange).toHaveBeenCalledExactlyOnceWith("3");
  expect(shown()).toBe("Mei");
  await trigger().click();
  await expect.poll(found).toEqual(["Sofia", "Daniel", "Mei"]);
  expect(shown()).toBe("Mei");
});

test("asking: an old answer is ignored, and what is faded cannot be chosen", async () => {
  const waiting = new Map<string, () => void>();
  const signals = new Map<string, AbortSignal>();
  const onChange = vi.fn();
  render(
    <Select
      aria-label="Sort"
      onChange={onChange}
      search={(query, { signal }) => {
        signals.set(query, signal);
        return new Promise((resolve) => {
          waiting.set(query, () => resolve(findPeople(query)));
        });
      }}
    />,
  );
  await trigger().click();
  await expect.poll(() => waiting.has("")).toBe(true);
  await expect.element(page.getByText("Loading")).toBeVisible();
  waiting.get("")!();
  await expect.poll(found).toHaveLength(3);

  await userEvent.keyboard("s");
  await expect.poll(() => waiting.has("s")).toBe(true);
  expect(get("select-list").getAttribute("aria-busy")).toBe("true");
  await userEvent.keyboard("{Enter}");
  option("1").click();
  expect(onChange).not.toHaveBeenCalled();
  await userEvent.keyboard("{Backspace}d");
  await expect.poll(() => waiting.has("d")).toBe(true);
  expect(signals.get("s")!.aborted).toBe(true);
  waiting.get("d")!();
  await expect.poll(found).toEqual(["Daniel"]);
  waiting.get("s")!();
  await wait(50);
  expect(found()).toEqual(["Daniel"]);
  await userEvent.keyboard("{Enter}");
  expect(onChange).toHaveBeenCalledExactlyOnceWith("2");
});

test("asking: choices outlive the search that found them", async () => {
  const onChange = vi.fn();
  render(
    <Select
      aria-label="Sort"
      defaultValue={["9"]}
      items={[{ label: "Ahmed", value: "9" }]}
      multiple
      name="people"
      onChange={onChange}
      search={(query) => Promise.resolve(findPeople(query))}
    />,
  );
  expect(shown()).toBe("Ahmed");
  await trigger().click();
  await userEvent.keyboard("mei");
  await expect.poll(found).toEqual(["Mei"]);
  await userEvent.keyboard("{Enter}");
  await userEvent.clear(get("select-input"));
  await userEvent.keyboard("dan");
  await expect.poll(found).toEqual(["Daniel"]);
  await userEvent.keyboard("{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(["9", "3", "2"]);
  expect(get("select-names").textContent).toBe("Ahmed, Mei, Daniel");
});

test("asking: a failure can be asked again, by the button and by Enter", async () => {
  let works = false;
  const search = vi.fn((query: string) => {
    if (!works) throw new Error("offline");
    return Promise.resolve(findPeople(query));
  });
  render(<Select aria-label="Sort" search={search} />);
  await trigger().click();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Could not load");
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => search.mock.calls.length).toBe(2);
  await expect.element(page.getByRole("alert")).toBeVisible();
  works = true;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect.poll(found).toHaveLength(3);
  expect(find("select-failed")).toBeNull();
  expect(document.activeElement).toBe(get("select-input"));
});

test("asking: closing before the answer calls it off", async () => {
  let signal: AbortSignal | undefined;
  render(
    <Select
      aria-label="Sort"
      search={(_, options) => {
        ({ signal } = options);
        return new Promise(vi.fn());
      }}
    />,
  );
  await trigger().click();
  await expect.poll(() => signal?.aborted).toBe(false);
  await userEvent.keyboard("{Escape}");
  await closed();
  expect(signal!.aborted).toBe(true);
});

test("a searched list keeps its side, and the search box its place", async () => {
  render(
    <div style={{ position: "fixed", bottom: 120, left: 20 }}>
      <Select aria-label="Sort" items={MANY} searchable />
    </div>,
  );
  await trigger().click();
  await expect.poll(() => get("select-popup").dataset.side).toBe("top");
  await wait(400);
  const y = () => get("select-search").getBoundingClientRect().y;
  const before = y();
  await userEvent.keyboard("40");
  await expect.poll(found).toEqual(["Row 40"]);
  await wait(50);
  expect(get("select-popup").dataset.side).toBe("top");
  expect(y()).toBeCloseTo(before, 0);
});
