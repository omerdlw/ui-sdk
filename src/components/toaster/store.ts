import type { ReactNode } from "react";

export type Intent = "danger" | "loading" | "neutral" | "success";

export interface ToastOptions {
  /** A line under the title. */
  readonly description?: ReactNode;
  /** One thing to do about it; with it the toast stays until it is closed. */
  readonly action?: { readonly label: string; readonly onClick: () => void };
  /** Milliseconds it is shown; `Infinity` until it is closed. */
  readonly duration?: number;
  /** A toast sent again with the same one takes its place. */
  readonly id?: string;
}

export interface Toast extends ToastOptions {
  readonly id: string;
  readonly intent: Intent;
  readonly title: ReactNode;
  /** False while it leaves. */
  readonly open: boolean;
  /** New each time it is sent, so that its time starts again. */
  readonly turn: number;
}

/** Outside React, so that anything can send one: a request, a socket, a store. */
let toasts: readonly Toast[] = [];
let turn = 0;
const listeners = new Set<() => void>();

const set = (next: readonly Toast[]) => {
  toasts = next;
  for (const listener of listeners) listener();
};

function send(
  intent: Intent,
  title: ReactNode,
  options: ToastOptions = {},
): string {
  turn += 1;
  const id = options.id ?? `toast-${turn}`;
  /** The server has nobody to tell, and would tell the next one who asks. */
  if (typeof window === "undefined") return id;
  const next: Toast = { ...options, id, intent, open: true, title, turn };
  const known = toasts.some((one) => one.id === id && one.open);
  set(
    known
      ? toasts.map((one) => (one.id === id ? next : one))
      : [...toasts.filter((one) => one.id !== id), next],
  );
  return id;
}

/** Closes one, or all of them. */
const dismiss = (id?: string) =>
  set(
    toasts.map((one) =>
      id === undefined || one.id === id ? { ...one, open: false } : one,
    ),
  );

type Told<Value> = ReactNode | ((value: Value) => ReactNode);

const tell = <Value>(told: Told<Value>, value: Value) =>
  typeof told === "function" ? told(value) : told;

/** Says that something is under way, then how it ended. Gives the promise back. */
function promise<Value>(
  work: Promise<Value>,
  words: {
    readonly loading: ReactNode;
    readonly success: Told<Value>;
    readonly danger: Told<unknown>;
  },
  options?: ToastOptions,
): Promise<Value> {
  const { action, duration, ...rest } = options ?? {};
  const id = send("loading", words.loading, rest);
  const ended = { ...rest, action, duration, id };
  work.then(
    (value) => send("success", tell(words.success, value), ended),
    (error: unknown) => send("danger", tell(words.danger, error), ended),
  );
  return work;
}

export const toast = Object.assign(
  (title: ReactNode, options?: ToastOptions) => send("neutral", title, options),
  {
    danger: (title: ReactNode, options?: ToastOptions) =>
      send("danger", title, options),
    dismiss,
    promise,
    success: (title: ReactNode, options?: ToastOptions) =>
      send("success", title, options),
  },
);

export const store = {
  /** Takes a toast out once it has left. */
  forget: (id: string) =>
    set(toasts.filter((one) => one.id !== id || one.open)),
  get: () => toasts,
  subscribe: (listener: () => void) => {
    /** With nobody watching, those that were leaving are gone. */
    if (listeners.size === 0) toasts = toasts.filter(({ open }) => open);
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};
