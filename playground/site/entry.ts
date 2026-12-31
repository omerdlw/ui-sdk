import type { ReactNode } from "react";

import type { Demo } from "./demo/controls";
import type { ExampleEntry } from "./demo/example";

export const GROUPS = [
  "Actions",
  "Forms",
  "Selection",
  "Values",
  "Content",
  "Overlays",
  "Media",
] as const;

export interface Entry {
  readonly group: (typeof GROUPS)[number];
  /** What is imported with it. */
  readonly also?: readonly string[];
  readonly demo: Demo;
  readonly examples: readonly ExampleEntry[];
  /** Words with nothing under them, which a picture would swallow. */
  readonly bare?: boolean;
  /** Stands in for the demo on the overview, for what opens over the page. */
  readonly card?: ReactNode;
}
