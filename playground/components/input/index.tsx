import { Input } from "@omerdlw/ui-sdk";

import {
  choice,
  demo,
  element,
  size,
  text,
  toggle,
  width,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Adornments from "./adornments";
import Amounts from "./amounts";
import Password from "./password";

export const entry: Entry = {
  group: "Forms",
  demo: demo({
    controls: {
      type: choice(["text", "email", "password", "search"], "text", "email"),
      placeholder: text("Type here"),
      start: text(""),
      end: text(""),
      size,
      width,
      invalid: toggle(),
      disabled: toggle(),
    },
    render: ({ end, start, ...props }) => (
      <Input
        aria-label="Example"
        end={end || undefined}
        start={start || undefined}
        {...props}
      />
    ),
    code: (attributes) =>
      element("Input", ['aria-label="Example"', ...attributes]),
  }),
  examples: [
    {
      title: "Icons and units",
      about:
        "The start and the end hold an icon, a unit or a button. A click on them still lands in the text.",
      file: "adornments",
      Show: Adornments,
    },
    {
      title: "Numbers only",
      about:
        "With only, any other character is refused before it is written, and pasted text is cleaned.",
      file: "amounts",
      Show: Amounts,
    },
    {
      title: "Password",
      about: "It shows and hides by itself, and warns while Caps Lock is on.",
      file: "password",
      Show: Password,
    },
  ],
};
