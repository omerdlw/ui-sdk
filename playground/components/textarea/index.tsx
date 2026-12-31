import { Textarea } from "@omerdlw/ui-sdk";

import {
  amount,
  demo,
  element,
  size,
  text,
  toggle,
  width,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Feedback from "./feedback";

export const entry: Entry = {
  group: "Forms",
  bare: true,
  demo: demo({
    controls: {
      placeholder: text("Write a message"),
      rows: amount([1, 8, 1], 3),
      maxLength: amount([20, 500, 20], 0, 200),
      count: toggle(true),
      size,
      width,
      invalid: toggle(),
      disabled: toggle(),
    },
    render: (props) => <Textarea aria-label="Message" {...props} />,
    code: (attributes) =>
      element("Textarea", ['aria-label="Message"', ...attributes]),
  }),
  examples: [
    {
      title: "Growing, up to a limit",
      about:
        "It grows to maxRows and then scrolls. The count stands beside maxLength.",
      file: "feedback",
      Show: Feedback,
    },
  ],
};
