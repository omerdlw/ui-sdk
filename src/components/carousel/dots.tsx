import { type ComponentProps, useRef } from "react";

import { mergeProps, useBox, usePress, useRoving } from "../../core";
import { type ComponentModel, Part } from "../../system";

type Parts = ComponentModel<"dot" | "dots" | "thumb">;

interface DotProps extends ComponentProps<"button"> {
  readonly parts: Parts;
}

function Dot({ parts, ...element }: DotProps) {
  const press = usePress();
  return (
    <Part
      {...mergeProps(element, press.props)}
      as="button"
      focused={press.focused}
      hovered={press.hovered}
      of={parts}
      part="dot"
      pressed={press.pressed}
      type="button"
    />
  );
}

interface DotsProps {
  readonly parts: Parts;
  readonly count: number;
  readonly current: number;
  readonly labelOf: (position: number) => string;
  readonly onGo: (index: number) => void;
}

export function Dots({ count, current, labelOf, onGo, parts }: DotsProps) {
  const row = useRef<HTMLDivElement>(null);
  const roving = useRoving({
    current,
    enabled: Array.from({ length: count }, () => true),
    onMove: onGo,
  });
  const { box } = useBox(row, String(current), String(count));

  return (
    <Part as="div" of={parts} part="dots" ref={row}>
      {box && <Part aria-hidden of={parts} part="thumb" place={box} />}
      {Array.from({ length: count }, (_, index) => (
        <Dot
          {...roving(index)}
          aria-current={index === current || undefined}
          aria-label={labelOf(index + 1)}
          data-value={index}
          key={index}
          onClick={() => onGo(index)}
          parts={parts}
        />
      ))}
    </Part>
  );
}
