import { NumberInput } from "@omerdlw/ui-sdk";

import {
  amount,
  demo,
  element,
  size,
  toggle,
  width,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Formats from "./formats";
import Seats from "./seats";

export const entry: Entry = {
  group: "Forms",
  demo: demo({
    controls: {
      step: amount([1, 10, 1], 1),
      size,
      width,
      invalid: toggle(),
      disabled: toggle(),
    },
    render: (props) => (
      <NumberInput
        aria-label="Quantity"
        defaultValue={12}
        max={99}
        min={0}
        {...props}
      />
    ),
    code: (attributes) =>
      element("NumberInput", [
        'aria-label="Quantity"',
        "defaultValue={12}",
        "max={99}",
        "min={0}",
        ...attributes,
      ]),
  }),
  examples: [
    {
      title: "Within limits",
      about:
        "Hold a button to go on. A number out of the limits is corrected on leaving.",
      file: "seats",
      Show: Seats,
    },
    {
      title: "Currencies and languages",
      about:
        "The locale decides how a number is written and read, the format what stands with it.",
      file: "formats",
      Show: Formats,
    },
  ],
};
