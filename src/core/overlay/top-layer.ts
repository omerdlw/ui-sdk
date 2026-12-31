/**
 * A ref for a `popover="manual"` element. The browser lifts it above the page
 * from where it stands, so it needs no portal and keeps the theme around it.
 */
export function showOnTop(node: HTMLElement | null): void {
  if (node && !node.matches(":popover-open")) node.showPopover();
}
