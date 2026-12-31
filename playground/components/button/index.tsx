import { Button } from "@omerdlw/ui-sdk";

import {
  children,
  choice,
  demo,
  element,
  size,
  toggle,
  width,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Icons from "./icons";
import Intents from "./intents";
import LinkButton from "./link";
import Loading from "./loading";

export const entry: Entry = {
  group: "Actions",
  demo: demo({
    controls: {
      children: children("Save changes"),
      intent: choice(
        ["neutral", "primary", "danger", "ghost"],
        "neutral",
        "primary",
      ),
      size,
      width,
      loading: toggle(),
      disabled: toggle(),
    },
    render: (props) => <Button {...props} />,
    code: (attributes, { children }) => element("Button", attributes, children),
  }),
  examples: [
    {
      title: "Intents",
      about:
        "Use one primary action per view. Neutral carries everything else, ghost stays quiet beside content, and danger marks what cannot be undone.",
      file: "intents",
      Show: Intents,
    },
    {
      title: "Loading",
      about:
        "The button keeps its width, name and focus while the request runs, and lets no second press through.",
      file: "loading",
      Show: Loading,
    },
    {
      title: "With icons",
      about:
        "An icon beside the words needs nothing more. A button that is only an icon takes the icon prop and an aria-label.",
      file: "icons",
      Show: Icons,
    },
    {
      title: "As a link",
      about:
        "With an href it becomes a real link, drawn by the router of your application.",
      file: "link",
      Show: LinkButton,
    },
  ],
};
