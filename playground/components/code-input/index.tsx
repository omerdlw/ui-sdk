import { CodeInput } from "@omerdlw/ui-sdk";

import { amount, demo, element, size, toggle } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Invite from "./invite";
import Verify from "./verify";

export const entry: Entry = {
  group: "Forms",
  card: <CodeInput aria-label="Code" defaultValue="48" length={4} />,
  demo: demo({
    controls: {
      length: amount([3, 8, 1], 6),
      letters: toggle(),
      size,
      invalid: toggle(),
      disabled: toggle(),
    },
    render: (props) => (
      <CodeInput aria-label="Verification code" defaultValue="481" {...props} />
    ),
    code: (attributes) =>
      element("CodeInput", [
        'aria-label="Verification code"',
        'defaultValue="481"',
        ...attributes,
      ]),
  }),
  examples: [
    {
      title: "Verifying at the last digit",
      about: "onComplete runs once the code is whole. Here 123456 is right.",
      file: "verify",
      Show: Verify,
    },
    {
      title: "Letters and groups",
      about: "A pasted code may have spaces and dashes of its own.",
      file: "invite",
      Show: Invite,
    },
  ],
};
