import { type PointerEvent, useState } from "react";

export interface HoverProps {
  onPointerEnter: (event: PointerEvent) => void;
  onPointerLeave: (event: PointerEvent) => void;
}

export interface Hover {
  readonly hovered: boolean;
  readonly props: HoverProps;
}

/** Hover for pointers that can: a finger leaves none behind. */
export function useHover(): Hover {
  const [hovered, setHovered] = useState(false);
  return {
    hovered,
    props: {
      onPointerEnter: ({ pointerType }) => {
        if (pointerType !== "touch") setHovered(true);
      },
      onPointerLeave: () => setHovered(false),
    },
  };
}
