import type { ReactNode } from "react";

import { useFocusRing } from "../../core";
import { type ComponentModel, Part } from "../../system";

interface PanelProps {
  readonly appear: boolean;
  readonly children: ReactNode;
  readonly hidden: boolean;
  readonly id: string;
  readonly labelledBy: string;
  readonly parts: ComponentModel<"panel">;
}

export function Panel({ children, labelledBy, parts, ...rest }: PanelProps) {
  const ring = useFocusRing();
  return (
    <Part
      {...rest}
      aria-labelledby={labelledBy}
      as="div"
      focused={ring.focused}
      of={parts}
      onBlur={ring.props.onBlur}
      onFocus={(event) => {
        /** What stands in it shows its own focus. */
        if (event.target === event.currentTarget) ring.props.onFocus(event);
      }}
      part="panel"
      role="tabpanel"
      tabIndex={0}
    >
      {children}
    </Part>
  );
}
