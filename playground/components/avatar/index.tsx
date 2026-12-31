import { Avatar } from "@omerdlw/ui-sdk";

import { demo, element, size, text } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Members from "./members";
import Sources from "./sources";

export const entry: Entry = {
  group: "Media",
  demo: demo({
    controls: {
      name: text("Sofia Marino"),
      size: { ...size, initial: "lg" },
    },
    render: (props) => <Avatar {...props} />,
    code: (attributes) => element("Avatar", attributes),
  }),
  examples: [
    {
      title: "Beside a name",
      about:
        "The name is already written out, so the avatar is hidden from screen readers.",
      file: "members",
      Show: Members,
    },
    {
      title: "Pictures and fallbacks",
      about:
        "The picture when there is one, the initials when it is missing or fails, a figure when nothing is known.",
      file: "sources",
      Show: Sources,
    },
  ],
};
