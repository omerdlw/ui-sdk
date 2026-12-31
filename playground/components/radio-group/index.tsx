import { RadioGroup } from "@omerdlw/ui-sdk";

import { choice, demo, element, size, toggle } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Closed from "./closed";
import Delivery from "./delivery";

const items = [
  { label: "Standard", value: "standard" },
  { label: "Express", value: "express" },
  { label: "Next day", value: "next-day" },
];

export const entry: Entry = {
  group: "Selection",
  bare: true,
  demo: demo({
    controls: {
      layout: choice(["column", "row"], "column"),
      size,
      invalid: toggle(),
      disabled: toggle(),
    },
    render: (props) => (
      <RadioGroup
        aria-label="Delivery"
        defaultValue="standard"
        items={items}
        {...props}
      />
    ),
    code: (attributes) =>
      element("RadioGroup", [
        'aria-label="Delivery"',
        'defaultValue="standard"',
        "items={items}",
        ...attributes,
      ]),
  }),
  examples: [
    {
      title: "With details",
      about:
        "A label can hold more than a word, such as a price and a delivery time.",
      file: "delivery",
      Show: Delivery,
    },
    {
      title: "Closed options",
      about:
        "A disabled option stays in sight and is passed over by the arrow keys.",
      file: "closed",
      Show: Closed,
    },
  ],
};
