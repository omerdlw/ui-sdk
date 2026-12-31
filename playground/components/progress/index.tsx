import { Progress } from "@omerdlw/ui-sdk";

import {
  amount,
  choice,
  demo,
  element,
  size,
  toggle,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Steps from "./steps";
import Upload from "./upload";
import Waiting from "./waiting";

export const entry: Entry = {
  group: "Values",
  demo: demo({
    controls: {
      value: amount([0, 100, 1], -1, 64),
      shape: choice(["bar", "ring"], "bar"),
      size,
      waiting: { ...toggle(), aside: true },
    },
    render: ({ value, waiting, ...props }) => (
      <div className="grid w-full max-w-sm justify-items-center">
        <Progress
          aria-label="Upload"
          value={waiting ? null : value}
          {...props}
        />
      </div>
    ),
    code: (attributes, { waiting }) =>
      element("Progress", [
        'aria-label="Upload"',
        ...attributes.map((attribute) =>
          waiting ? attribute.replace(/^value=.+$/, "value={null}") : attribute,
        ),
      ]),
  }),
  examples: [
    {
      title: "An upload",
      about: "A new value is travelled to, however unevenly the values arrive.",
      file: "upload",
      Show: Upload,
    },
    {
      title: "Counting steps",
      about: "Set max to the number of steps, and format says them in words.",
      file: "steps",
      Show: Steps,
    },
    {
      title: "Unknown length",
      about: "With null it moves without promising an end.",
      file: "waiting",
      Show: Waiting,
    },
  ],
};
