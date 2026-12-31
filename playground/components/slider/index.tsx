import { Slider } from "@omerdlw/ui-sdk";

import {
  amount,
  demo,
  element,
  size,
  toggle,
  width,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Commit from "./commit";
import Price from "./price";

export const entry: Entry = {
  group: "Values",
  demo: demo({
    controls: {
      min: amount([0, 50, 5], 0),
      max: amount([60, 200, 10], 100),
      step: amount([1, 20, 1], 1),
      size,
      width,
      bubble: toggle(true),
      range: toggle(),
      disabled: toggle(),
    },
    render: ({ range, ...props }) =>
      range ? (
        <Slider aria-label="Volume" key="range" range {...props} />
      ) : (
        <Slider aria-label="Volume" defaultValue={55} key="one" {...props} />
      ),
    code: (attributes, { range }) =>
      element("Slider", [
        'aria-label="Volume"',
        ...(range ? [] : ["defaultValue={55}"]),
        ...attributes,
      ]),
  }),
  examples: [
    {
      title: "A range",
      about:
        "Two thumbs that may meet and never pass each other. The format is used by the bubble and by screen readers.",
      file: "price",
      Show: Price,
    },
    {
      title: "Saving on release",
      about: "Follow onChange to show the value, and save once with onCommit.",
      file: "commit",
      Show: Commit,
    },
  ],
};
