import { usePress } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface ArrowProps {
  readonly parts: ComponentModel<"arrow", "next" | "previous">;
  readonly side: "next" | "previous";
  readonly label: string;
  /** Whether there is anything left on this side. */
  readonly open: boolean;
  readonly onPress: () => void;
}

/** Leaves when there is nowhere to go, but never from under the keyboard. */
export function Arrow({ label, onPress, open, parts, side }: ArrowProps) {
  const press = usePress({ blocked: !open });
  const Icon = parts.draw[side];
  return (
    <Part
      {...press.props}
      aria-disabled={!open || undefined}
      aria-label={label}
      as="button"
      data-side={side}
      focused={press.focused}
      hovered={press.hovered && open}
      of={parts}
      onClick={onPress}
      part="arrow"
      present={open || press.focused}
      pressed={press.pressed}
      type="button"
    >
      <Icon />
    </Part>
  );
}
