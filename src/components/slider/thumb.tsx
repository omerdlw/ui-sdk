import type { ComponentProps, ReactNode, Ref } from "react";

import { useFocusRing } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface ThumbProps extends Omit<ComponentProps<"input">, "ref" | "type"> {
  readonly parts: ComponentModel<"bubble" | "thumb", string, "held">;
  readonly place: "end" | "start";
  readonly held: boolean;
  readonly hovered: boolean;
  /** Shown above it while it is held or the keyboard is on it. */
  readonly bubble: ReactNode;
  readonly control: Ref<HTMLInputElement>;
}

export function Thumb({
  bubble,
  control,
  held,
  hovered,
  parts,
  place,
  ...element
}: ThumbProps) {
  const ring = useFocusRing();
  return (
    <Part
      data-start={place === "start" ? "" : undefined}
      focused={ring.focused}
      hovered={hovered}
      of={parts}
      part="thumb"
      pressed={held}
      states={{ held }}
    >
      <input
        {...element}
        {...ring.props}
        className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
        ref={control}
        type="range"
      />
      <Part
        aria-hidden
        of={parts}
        part="bubble"
        present={bubble != null && (held || ring.focused)}
      >
        {bubble}
      </Part>
    </Part>
  );
}
