import { Pagination } from "@omerdlw/ui-sdk";

import { amount, demo, element, size } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Compact from "./compact";
import Invoices from "./invoices";
import Links from "./links";

export const entry: Entry = {
  group: "Actions",
  bare: true,
  card: <Pagination count={12} defaultPage={4} siblings={0} size="sm" />,
  demo: demo({
    controls: {
      count: amount([1, 50, 1], 0, 12),
      siblings: amount([0, 2, 1], 1),
      size,
    },
    render: (props) => <Pagination defaultPage={4} {...props} />,
    code: (attributes) =>
      element("Pagination", ["defaultPage={4}", ...attributes]),
  }),
  examples: [
    {
      title: "Paging a list",
      about:
        "Hold the page in state and slice the list, or send it with the request.",
      file: "invoices",
      Show: Invoices,
    },
    {
      title: "With links",
      about:
        "Give every page an address, so that it can be shared, opened in a tab and found by search engines.",
      file: "links",
      Show: Links,
    },
    {
      title: "On small screens",
      about: "Without siblings and at a smaller size it fits a phone.",
      file: "compact",
      Show: Compact,
    },
  ],
};
