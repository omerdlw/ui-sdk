import { Input, Label } from "@omerdlw/ui-sdk";

import {
  children,
  demo,
  element,
  size,
  toggle,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Group from "./group";

export const entry: Entry = {
  group: "Forms",
  bare: true,
  demo: demo({
    controls: {
      children: children("Company name"),
      size,
      required: toggle(true),
      invalid: toggle(),
      disabled: toggle(),
    },
    render: (props) => (
      <div className="grid gap-2">
        <Label htmlFor="company" {...props} />
        <Input disabled={props.disabled} id="company" />
      </div>
    ),
    code: (attributes, { children }) =>
      `${element("Label", ['htmlFor="company"', ...attributes], children)}\n<Input id="company" />`,
  }),
  examples: [
    {
      title: "Naming a group",
      about:
        "A Listbox or a RadioGroup is not reached by htmlFor. Give the label an id and point to it.",
      file: "group",
      Show: Group,
    },
  ],
};
