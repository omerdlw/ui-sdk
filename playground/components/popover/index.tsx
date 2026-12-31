import { Button, Popover } from "@omerdlw/ui-sdk";

import { choice, demo, element } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Filters from "./filters";
import Person from "./person";

export const entry: Entry = {
  group: "Overlays",
  card: (
    <div className="grid justify-items-center gap-2">
      <Button>Share</Button>
      <div className="w-52 rounded-ui-lg bg-ui-overlay p-4 text-ui-sm shadow-xl ring-1 ring-ui-border">
        Anyone with the link can read this page.
      </div>
    </div>
  ),
  demo: demo({
    controls: {
      side: choice(["bottom", "top", "left", "right"], "bottom"),
      align: choice(["start", "center", "end"], "start"),
      size: choice(["sm", "md", "lg"], "md"),
    },
    render: (props) => (
      <Popover
        {...props}
        content="Anyone with the link can read this page. Only members can change it."
      >
        <Button>Share</Button>
      </Popover>
    ),
    code: (attributes) =>
      element(
        "Popover",
        ["content={content}", ...attributes],
        "<Button>Share</Button>",
      ),
  }),
  examples: [
    {
      title: "A few fields",
      about:
        "Point focus at the first field. Content written as a function is given what closes it.",
      file: "filters",
      Show: Filters,
    },
    {
      title: "Something to read",
      about: "It opens on a press, so it works by touch, unlike a tooltip.",
      file: "person",
      Show: Person,
    },
  ],
};
