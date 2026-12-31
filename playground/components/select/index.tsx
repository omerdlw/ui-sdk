import { Select } from "@omerdlw/ui-sdk";

import {
  demo,
  element,
  size,
  text,
  toggle,
  width,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Assignee from "./assignee";
import Country from "./country";
import Groups from "./groups";
import Remote from "./remote";
import Reviewers from "./reviewers";

const items = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Highest amount", value: "highest" },
  { label: "Lowest amount", value: "lowest" },
];

export const entry: Entry = {
  group: "Selection",
  demo: demo({
    controls: {
      placeholder: text("Sort by"),
      multiple: toggle(),
      searchable: toggle(),
      size,
      width,
      invalid: toggle(),
      disabled: toggle(),
    },
    render: ({ multiple, ...props }) => (
      <Select
        aria-label="Sort by"
        items={items}
        key={String(multiple)}
        multiple={multiple}
        {...props}
      />
    ),
    code: (attributes) =>
      element("Select", [
        'aria-label="Sort by"',
        "items={items}",
        ...attributes,
      ]),
  }),
  examples: [
    {
      title: "A long list",
      about: "With searchable, typing narrows the list to what it finds.",
      file: "country",
      Show: Country,
    },
    {
      title: "Groups and descriptions",
      about: "The button shows the label alone. The search looks in both.",
      file: "groups",
      Show: Groups,
    },
    {
      title: "Searching a server",
      about:
        "Give search a function and it asks as the list opens and after each pause. What is chosen stays, whatever is found next.",
      file: "remote",
      Show: Remote,
    },
    {
      title: "Choosing several",
      about:
        "With multiple the list stays open. Names that do not fit are counted.",
      file: "reviewers",
      Show: Reviewers,
    },
    {
      title: "Rich options",
      about:
        "When a label is more than words, give the item its text so that typing still finds it.",
      file: "assignee",
      Show: Assignee,
    },
  ],
};
