import { Button, SidePanel, type SidePanelProps } from "@omerdlw/ui-sdk";
import { useState } from "react";

import { choice, demo, element, text, toggle } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Activity from "./activity";
import Both from "./both";
import Player from "./player";

function Opener(props: Omit<SidePanelProps, "onClose" | "open">) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(!open)}>Toggle panel</Button>
      <SidePanel {...props} onClose={() => setOpen(false)} open={open}>
        The page behind it stays in use.
      </SidePanel>
    </>
  );
}

export const entry: Entry = {
  group: "Overlays",
  card: (
    <div className="flex h-36 w-60 justify-between overflow-hidden rounded-ui-lg bg-ui-control ring-1 ring-ui-border ring-inset">
      <div className="grid flex-1 place-items-center text-ui-sm text-ui-foreground-muted">
        The page
      </div>
      <div className="w-28 border-l border-ui-border bg-ui-overlay p-3">
        <p className="font-semibold">Activity</p>
        <p className="mt-1 text-ui-sm text-ui-foreground-muted">4 updates</p>
      </div>
    </div>
  ),
  demo: demo({
    controls: {
      title: text("Activity"),
      description: text("What happened today."),
      side: choice(["left", "right", "top", "bottom"], "right"),
      size: choice(["sm", "md", "lg"], "md"),
      dismissible: toggle(true, true),
    },
    render: (props) => <Opener {...props} />,
    code: (attributes) =>
      element(
        "SidePanel",
        ["onClose={() => setOpen(false)}", "open={open}", ...attributes],
        "…",
      ),
  }),
  examples: [
    {
      title: "Beside the page",
      about: "The page takes the room the panel says it needs.",
      file: "activity",
      Show: Activity,
    },
    {
      title: "Both sides",
      about: "One at the left and one at the right stay together.",
      file: "both",
      Show: Both,
    },
    {
      title: "A player",
      about:
        "Without a title, description or footer the panel holds what you put in it, and nothing else.",
      file: "player",
      Show: Player,
    },
  ],
};
