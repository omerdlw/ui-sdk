import { Accordion } from "@omerdlw/ui-sdk";

import { demo, element, size, toggle } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Filters from "./filters";
import Questions from "./questions";

const ITEMS = [
  {
    value: "shipping",
    label: "How long is shipping?",
    content: "Two working days within the country, five abroad.",
  },
  {
    value: "returns",
    label: "Can I return it?",
    content: "Within thirty days, unused and in its box.",
  },
  {
    value: "warranty",
    label: "Is there a warranty?",
    content: "Two years, for anything that breaks by itself.",
  },
] as const;

export const entry: Entry = {
  group: "Content",
  bare: true,
  demo: demo({
    controls: { size, multiple: toggle() },
    render: ({ multiple, size: scale }) => (
      <div className="w-full max-w-sm">
        <Accordion
          items={ITEMS}
          key={String(multiple)}
          multiple={multiple}
          size={scale}
        />
      </div>
    ),
    code: (attributes) =>
      element("Accordion", ["items={items}", ...attributes]),
  }),
  examples: [
    {
      title: "Questions",
      about:
        "One is open at a time. Set level so its headings fit the page around it.",
      file: "questions",
      Show: Questions,
    },
    {
      title: "Several at once",
      about: "With multiple the value is an array.",
      file: "filters",
      Show: Filters,
    },
  ],
};
