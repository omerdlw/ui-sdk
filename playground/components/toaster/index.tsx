import { Button, toast, Toaster } from "@omerdlw/ui-sdk";

import { amount, choice, demo, element } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Kinds from "./kinds";
import Upload from "./upload";

export const entry: Entry = {
  group: "Overlays",
  also: ["toast"],
  card: (
    <div className="grid w-56 gap-0.5 rounded-ui-lg bg-ui-overlay p-3.5 shadow-xl ring-1 ring-ui-border">
      <p className="font-medium">Saved</p>
      <p className="text-ui-sm text-ui-foreground-muted">
        Everyone can see it now.
      </p>
    </div>
  ),
  demo: demo({
    controls: {
      side: choice(["top", "bottom"], "bottom"),
      align: choice(["start", "center", "end"], "end"),
      max: amount([1, 5, 1], 3),
      duration: amount([1000, 10000, 500], 5000),
    },
    render: (props) => (
      <>
        <Button onClick={() => toast("Link copied")}>Copy link</Button>
        <Toaster {...props} />
      </>
    ),
    code: (attributes) =>
      `${element("Toaster", attributes)}\n\ntoast("Link copied");`,
  }),
  examples: [
    {
      title: "Kinds",
      about:
        "One with an action stays until it is closed. Sent again with the same id, it takes the other's place.",
      file: "kinds",
      Show: Kinds,
    },
    {
      title: "Following a promise",
      about: "One toast changes its words from start to end.",
      file: "upload",
      Show: Upload,
    },
  ],
};
