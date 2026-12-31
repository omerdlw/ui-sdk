import { Field, Input } from "@omerdlw/ui-sdk";

import {
  choice,
  demo,
  element,
  size,
  text,
  toggle,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Controls from "./controls";
import Settings from "./settings";
import Validation from "./validation";

export const entry: Entry = {
  group: "Forms",
  bare: true,
  demo: demo({
    controls: {
      label: text("Work email"),
      description: text("We send receipts to this address."),
      error: text(""),
      layout: choice(["column", "row"], "column"),
      size,
      required: toggle(),
      disabled: toggle(),
    },
    render: (props) => (
      <Field className="w-full max-w-sm" {...props}>
        <Input placeholder="name@company.com" type="email" width="full" />
      </Field>
    ),
    code: (attributes) =>
      element(
        "Field",
        attributes,
        '<Input placeholder="name@company.com" type="email" width="full" />',
      ),
  }),
  examples: [
    {
      title: "Validation",
      about:
        "Pass the error once there is one. It takes the place of the description and is read out.",
      file: "validation",
      Show: Validation,
    },
    {
      title: "Settings in rows",
      about:
        "The row layout puts the control at the end, for a list of preferences.",
      file: "settings",
      Show: Settings,
    },
    {
      title: "Around any control",
      about:
        "The same Field names a Select or a RadioGroup. Nothing has to be connected by hand.",
      file: "controls",
      Show: Controls,
    },
  ],
};
