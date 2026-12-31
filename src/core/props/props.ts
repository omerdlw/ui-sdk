import type { Ref, RefCallback } from "react";

type Handler = (event: unknown) => void;

const isHandler = (name: string, value: unknown): value is Handler =>
  /^on[A-Z]/.test(name) && typeof value === "function";

/** Joins two sets of props: handlers run in order, any other later prop wins. */
export function mergeProps<A extends object, B extends object>(
  first: A,
  second: B,
): A & B {
  const merged: Record<string, unknown> = Object.fromEntries(
    Object.entries(first),
  );
  for (const [name, value] of Object.entries(second)) {
    const earlier = merged[name];
    merged[name] =
      isHandler(name, earlier) && isHandler(name, value)
        ? (event: unknown) => {
            earlier(event);
            value(event);
          }
        : (value ?? earlier);
  }
  return merged as A & B;
}

export function mergeRefs<T>(
  ...refs: readonly (Ref<T> | undefined)[]
): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref !== "function") {
        if (ref) ref.current = node;
        return () => {
          if (ref) ref.current = null;
        };
      }
      const cleanup = ref(node);
      return typeof cleanup === "function" ? cleanup : () => void ref(null);
    });
    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  };
}
