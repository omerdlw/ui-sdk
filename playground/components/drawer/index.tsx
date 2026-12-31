import {
  Button,
  Drawer,
  type DrawerProps,
  Field,
  Input,
} from "@omerdlw/ui-sdk";
import { useState } from "react";

import { choice, demo, element, text, toggle } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Details from "./details";
import Filters from "./filters";

function Opener(props: Omit<DrawerProps, "children" | "onClose" | "open">) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer
        {...props}
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button intent="primary" onClick={close}>
              Save changes
            </Button>
          </>
        }
        onClose={close}
        open={open}
      >
        <Field label="Display name">
          <Input defaultValue="Sofia Marino" width="full" />
        </Field>
      </Drawer>
    </>
  );
}

export const entry: Entry = {
  group: "Overlays",
  card: (
    <div className="flex h-36 w-60 justify-end overflow-hidden rounded-ui-lg bg-ui-control ring-1 ring-ui-border ring-inset">
      <div className="grid w-32 content-between bg-ui-overlay p-3 shadow-xl ring-1 ring-ui-border">
        <p className="font-semibold">Filters</p>
        <Button intent="primary" size="xs">
          Apply
        </Button>
      </div>
    </div>
  ),
  demo: demo({
    controls: {
      title: text("Edit profile"),
      side: choice(["left", "right", "top", "bottom"], "right"),
      size: choice(["sm", "md", "lg"], "md"),
      dismissible: toggle(true, true),
    },
    render: (props) => <Opener {...props} />,
    code: (attributes) =>
      element(
        "Drawer",
        [
          "footer={footer}",
          "onClose={() => setOpen(false)}",
          "open={open}",
          ...attributes,
        ],
        "…",
      ),
  }),
  examples: [
    {
      title: "Filters",
      about: "From the side it leaves the list in view.",
      file: "filters",
      Show: Filters,
    },
    {
      title: "From below",
      about:
        "A drawer at the bottom has a grip and can be pulled away, which suits a phone.",
      file: "details",
      Show: Details,
    },
  ],
};
