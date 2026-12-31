import { Segmented } from "@omerdlw/ui-sdk";

import { demo, element, size, toggle, width } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Report from "./report";
import Scrolling from "./scrolling";

const items = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
];

export const entry: Entry = {
  group: "Selection",
  demo: demo({
    controls: { size, width, disabled: toggle() },
    render: (props) => (
      <Segmented
        aria-label="Period"
        defaultValue="week"
        items={items}
        {...props}
      />
    ),
    code: (attributes) =>
      element("Segmented", [
        'aria-label="Period"',
        'defaultValue="week"',
        "items={items}",
        ...attributes,
      ]),
  }),
  examples: [
    {
      title: "Changing a report",
      about:
        "Drag the thumb or press a segment. The change arrives once, on release.",
      file: "report",
      Show: Report,
    },
    {
      title: "More than fits",
      about: "A long track scrolls and keeps the choice in the middle.",
      file: "scrolling",
      Show: Scrolling,
    },
  ],
};
