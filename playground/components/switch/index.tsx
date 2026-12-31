import { Switch } from "@omerdlw/ui-sdk";

import { demo, element, size, toggle } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Dependent from "./dependent";
import Preferences from "./preferences";

export const entry: Entry = {
  group: "Forms",
  demo: demo({
    controls: { size, defaultChecked: toggle(true), disabled: toggle() },
    render: (props) => (
      <Switch
        aria-label="Notifications"
        key={String(props.defaultChecked)}
        {...props}
      />
    ),
    code: (attributes) =>
      element("Switch", ['aria-label="Notifications"', ...attributes]),
  }),
  examples: [
    {
      title: "In a settings page",
      about: "A Field in a row names the switch and explains what it does.",
      file: "preferences",
      Show: Preferences,
    },
    {
      title: "Controlling other settings",
      about:
        "Hold the state in your application to open or close what depends on it.",
      file: "dependent",
      Show: Dependent,
    },
  ],
};
