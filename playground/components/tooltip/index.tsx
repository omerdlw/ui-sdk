import { Button, Tooltip } from "@omerdlw/ui-sdk";

import { amount, choice, demo, element, text } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Toolbar from "./toolbar";

export const entry: Entry = {
  group: "Overlays",
  card: (
    <div className="grid justify-items-center gap-2">
      <span className="rounded-ui-sm bg-ui-primary px-2.5 py-1.5 text-ui-sm text-ui-primary-foreground">
        Exports the current view
      </span>
      <Button>Export</Button>
    </div>
  ),
  demo: demo({
    controls: {
      content: text("Exports the current view"),
      side: choice(["top", "bottom", "left", "right"], "top"),
      align: choice(["center", "start", "end"], "center"),
      size: choice(["sm", "md", "lg"], "md"),
      delay: amount([0, 1500, 100], 500),
    },
    render: (props) => (
      <Tooltip {...props}>
        <Button>Export</Button>
      </Tooltip>
    ),
    code: (attributes) =>
      element("Tooltip", attributes, "<Button>Export</Button>"),
  }),
  examples: [
    {
      title: "In a toolbar",
      about:
        "After the first one the next opens at once. Each icon button keeps its own aria-label.",
      file: "toolbar",
      Show: Toolbar,
    },
  ],
};
