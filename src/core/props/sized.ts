import type { ReactElement } from "react";

/**
 * A popup's size for the button that opens it, so the two stay in proportion.
 * A button with a size keeps it, and a plain element has no sizes to take.
 */
export function sizeTrigger<Size>(
  child: ReactElement,
  size: Size,
): { size: Size } | null {
  const { size: own } = child.props as { size?: unknown };
  return typeof child.type === "string" || own !== undefined ? null : { size };
}
