import { Listbox } from "@omerdlw/ui-sdk";

import { demo, element, size, toggle, width } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Columns from "./columns";
import Groups from "./groups";
import Single from "./single";

const items = [
  { label: "Product updates", value: "product" },
  { label: "Security alerts", value: "security" },
  { label: "Billing", value: "billing" },
  { label: "Events", value: "events" },
];

export const entry: Entry = {
  group: "Selection",
  card: (
    <Listbox
      aria-label="Subscriptions"
      defaultValue={["security"]}
      items={items.slice(0, 3)}
      multiple
      size="sm"
    />
  ),
  demo: demo({
    controls: {
      size,
      width,
      multiple: toggle(true),
      invalid: toggle(),
      disabled: toggle(),
    },
    render: ({ multiple, ...props }) =>
      multiple ? (
        <Listbox
          aria-label="Subscriptions"
          defaultValue={["security", "billing"]}
          items={items}
          key="many"
          multiple
          {...props}
        />
      ) : (
        <Listbox
          aria-label="Subscriptions"
          defaultValue="security"
          items={items}
          key="one"
          {...props}
        />
      ),
    code: (attributes, { multiple }) =>
      element("Listbox", [
        'aria-label="Subscriptions"',
        multiple
          ? 'defaultValue={["security", "billing"]}'
          : 'defaultValue="security"',
        "items={items}",
        ...attributes,
      ]),
  }),
  examples: [
    {
      title: "Choosing several",
      about:
        "Shift selects a range, Ctrl or ⌘ adds one. The values arrive in the order of the list.",
      file: "columns",
      Show: Columns,
    },
    {
      title: "Groups and descriptions",
      about: "Ranges and arrows run through the headings.",
      file: "groups",
      Show: Groups,
    },
    {
      title: "Choosing one",
      about: "Without multiple, the arrow keys choose as they move.",
      file: "single",
      Show: Single,
    },
  ],
};
