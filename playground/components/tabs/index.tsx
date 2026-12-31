import { Tabs } from "@omerdlw/ui-sdk";

import {
  choice,
  demo,
  element,
  size,
  toggle,
  width,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Keep from "./keep";
import Project from "./project";

const ITEMS = [
  {
    value: "overview",
    label: "Overview",
    content: "Atlas ships in March. Two milestones are left.",
  },
  {
    value: "activity",
    label: "Activity",
    content: "Sofia closed four issues this morning.",
  },
  {
    value: "files",
    label: "Files",
    content: "Twelve files, last changed yesterday.",
  },
] as const;

export const entry: Entry = {
  group: "Content",
  bare: true,
  demo: demo({
    controls: {
      variant: choice(["line", "pill"], "line"),
      size,
      width,
      keep: toggle(),
    },
    render: (props) => (
      <Tabs
        {...props}
        aria-label="Project"
        className="w-full max-w-sm"
        items={ITEMS}
      />
    ),
    code: (attributes) =>
      element("Tabs", ['aria-label="Project"', "items={items}", ...attributes]),
  }),
  examples: [
    {
      title: "Counts and closed tabs",
      about:
        "A label is anything. A disabled tab is passed over by the arrows.",
      file: "project",
      Show: Project,
    },
    {
      title: "Keeping what was written",
      about:
        "With keep, a panel stays in the page once it was seen, so a half-written message is still there.",
      file: "keep",
      Show: Keep,
    },
  ],
};
