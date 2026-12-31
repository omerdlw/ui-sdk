import { useState } from "react";

export interface Presence {
  /** Stays true after `present` turns false, until `leave` is called. */
  readonly mounted: boolean;
  /** Whether it was already there on the first render, so it has not arrived. */
  readonly initial: boolean;
  readonly leave: () => void;
}

export function usePresence(present: boolean): Presence {
  const [mounted, setMounted] = useState(present);
  const [initial, setInitial] = useState(present);

  if (present && !mounted) setMounted(true);

  return {
    mounted: mounted || present,
    initial,
    leave: () => {
      setMounted(false);
      setInitial(false);
    },
  };
}
