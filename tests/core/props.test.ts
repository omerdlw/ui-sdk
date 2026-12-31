import { expect, test, vi } from "vitest";

import { mergeProps, mergeRefs } from "../../src/core";

test("handlers of both sides run, in order", () => {
  const calls: string[] = [];
  const merged = mergeProps(
    { onClick: () => calls.push("first") },
    { onClick: () => calls.push("second") },
  );
  (merged.onClick as (event: unknown) => void)({});
  expect(calls).toEqual(["first", "second"]);
});

test("a later prop wins unless it is undefined", () => {
  const merged = mergeProps(
    { id: "a", title: "kept" },
    {
      id: "b",
      title: undefined,
    },
  );
  expect(merged).toEqual({ id: "b", title: "kept" });
});

test("every ref receives the node and lets go of it", () => {
  const object = { current: null as string | null };
  const callback = vi.fn();
  const release = mergeRefs<string>(object, callback, undefined)("node");
  expect(object.current).toBe("node");
  expect(callback).toHaveBeenLastCalledWith("node");
  (release as () => void)();
  expect(object.current).toBeNull();
  expect(callback).toHaveBeenLastCalledWith(null);
});
