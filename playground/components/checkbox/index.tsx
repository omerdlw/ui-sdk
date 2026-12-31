import { Checkbox } from "@omerdlw/ui-sdk";

import {
  children,
  demo,
  element,
  size,
  toggle,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Consent from "./consent";
import Permissions from "./permissions";

export const entry: Entry = {
  group: "Forms",
  bare: true,
  demo: demo({
    controls: {
      children: children("I accept the terms of service"),
      size,
      defaultChecked: { ...toggle(true) },
      mixed: toggle(),
      invalid: toggle(),
      disabled: toggle(),
    },
    render: (props) => (
      <Checkbox key={String(props.defaultChecked)} {...props} />
    ),
    code: (attributes, { children }) =>
      element("Checkbox", attributes, children),
  }),
  examples: [
    {
      title: "Select all",
      about: "The parent is mixed while only some of its children are on.",
      file: "permissions",
      Show: Permissions,
    },
    {
      title: "Required consent",
      about:
        "A Field shows the error. The words of the checkbox stay its name.",
      file: "consent",
      Show: Consent,
    },
  ],
};
