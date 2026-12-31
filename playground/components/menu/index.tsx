import { Button, Menu } from "@omerdlw/ui-sdk";

import { EditIcon, MailIcon, TrashIcon } from "../../icons";
import { choice, demo, element } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Context from "./context";
import Links from "./links";
import Project from "./project";

const ITEMS = [
  { label: "Edit", icon: <EditIcon />, shortcut: "⌘E" },
  { label: "Send by email", icon: <MailIcon /> },
  "divider",
  { label: "Delete", icon: <TrashIcon />, danger: true },
] as const;

export const entry: Entry = {
  group: "Overlays",
  card: (
    <div className="grid w-48 rounded-ui-lg bg-ui-overlay p-1 text-ui-md shadow-xl ring-1 ring-ui-border">
      <span className="flex items-center gap-2.5 rounded-ui-md bg-ui-control-hover px-3 py-2">
        <EditIcon /> Edit
      </span>
      <span className="flex items-center gap-2.5 px-3 py-2 text-ui-danger">
        <TrashIcon /> Delete
      </span>
    </div>
  ),
  demo: demo({
    controls: {
      side: choice(["bottom", "top", "left", "right"], "bottom"),
      align: choice(["start", "center", "end"], "start"),
      size: choice(["sm", "md", "lg"], "md"),
    },
    render: (props) => (
      <Menu {...props} items={ITEMS}>
        <Button>Actions</Button>
      </Menu>
    ),
    code: (attributes) =>
      element(
        "Menu",
        ["items={items}", ...attributes],
        "<Button>Actions</Button>",
      ),
  }),
  examples: [
    {
      title: "An action to confirm",
      about:
        "The dialog it opens gives focus back to the button. Shortcuts are only shown: the app listens for the keys.",
      file: "project",
      Show: Project,
    },
    {
      title: "Links",
      about: "With href an item is a link, and can be opened in a new tab.",
      file: "links",
      Show: Links,
    },
    {
      title: "On a right click",
      about:
        "ContextMenu opens the same rows where the pointer is, over whatever it wraps.",
      file: "context",
      Show: Context,
    },
  ],
};
