import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { OptionItems } from "../../system";

/** Finds options for a text. The signal says when nobody waits for them anymore. */
export type SelectSearch<Value extends string = string> = (
  query: string,
  options: { readonly signal: AbortSignal },
) => Promise<OptionItems<Value>>;

export interface Answer {
  readonly query: string;
  /** `null` when the search failed. */
  readonly items: OptionItems | null;
}

export interface Results {
  readonly answer: Answer | null;
  readonly items: OptionItems;
  /** The answer is still on its way. */
  readonly loading: boolean;
  /** What is shown answers an earlier text, and cannot be chosen. */
  readonly stale: boolean;
  readonly failed: boolean;
  readonly ask: (query: string, soon?: boolean) => void;
  readonly retry: () => void;
  readonly stop: () => void;
}

/** Milliseconds without a letter before it asks. */
const PAUSE = 250;
const NONE: OptionItems = [];

/** Asks for options as they are searched, and listens to the last answer only. */
export function useResults(search: SelectSearch | undefined): Results {
  const [answer, setAnswer] = useState<Answer | null>(null);
  /** The question on its way. */
  const [asked, setAsked] = useState<string | null>(null);
  const latest = useRef(search);
  const question = useRef<AbortController | null>(null);
  useLayoutEffect(() => {
    latest.current = search;
  });
  useEffect(() => () => question.current?.abort(), []);

  const ask = (query: string, soon = false) => {
    if (!latest.current) return;
    question.current?.abort();
    const asking = new AbortController();
    const { signal } = asking;
    question.current = asking;
    setAsked(query);
    const settle = (items: OptionItems | null) => {
      if (signal.aborted) return;
      setAnswer({ items, query });
      setAsked(null);
    };
    const run = async () => {
      try {
        settle((await latest.current?.(query, { signal })) ?? NONE);
      } catch {
        settle(null);
      }
    };
    const timer = setTimeout(() => void run(), soon ? 0 : PAUSE);
    signal.addEventListener("abort", () => clearTimeout(timer));
  };

  const failed = answer?.items === null && asked === null;
  return {
    answer,
    ask: (query, soon) => {
      /** Opened again, it does not begin with what an old search found. */
      if (soon && answer?.query !== query) setAnswer(null);
      ask(query, soon);
    },
    failed,
    items: answer?.items ?? NONE,
    loading: asked !== null,
    retry: () => ask(answer?.query ?? "", true),
    stale: asked !== null && asked !== answer?.query,
    stop: () => {
      question.current?.abort();
      setAsked(null);
    },
  };
}
