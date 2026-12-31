import { Rating } from "@omerdlw/ui-sdk";

import {
  amount,
  choice,
  demo,
  element,
  size,
  toggle,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Average from "./average";
import Review from "./review";

export const entry: Entry = {
  group: "Values",
  bare: true,
  demo: demo({
    controls: {
      max: amount([3, 10, 1], 5),
      size: { ...size, initial: "lg" },
      step: choice(["1", "0.5"], "1", "0.5"),
      readOnly: toggle(),
      disabled: toggle(),
    },
    render: ({ step, ...props }) => (
      <Rating
        aria-label="Rating"
        defaultValue={3.5}
        step={step === "1" ? 1 : 0.5}
        {...props}
      />
    ),
    code: (attributes) =>
      element("Rating", [
        'aria-label="Rating"',
        "defaultValue={3.5}",
        ...attributes.map((attribute) =>
          attribute.replace(/^step="(.+)"$/, "step={$1}"),
        ),
      ]),
  }),
  examples: [
    {
      title: "Asking for a review",
      about: "The same press again clears it, and the value is then null.",
      file: "review",
      Show: Review,
    },
    {
      title: "Showing an average",
      about: "Read-only stars show any fraction.",
      file: "average",
      Show: Average,
    },
  ],
};
