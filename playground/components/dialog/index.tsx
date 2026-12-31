import {
  Button,
  Dialog,
  type DialogProps,
  Field,
  Input,
} from "@omerdlw/ui-sdk";
import { useState } from "react";

import { choice, demo, element, text, toggle } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Confirm from "./confirm";
import Form from "./form";

function Opener(props: Omit<DialogProps, "children" | "onClose" | "open">) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog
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
      </Dialog>
    </>
  );
}

export const entry: Entry = {
  group: "Overlays",
  card: (
    <div className="w-60 rounded-ui-lg bg-ui-overlay p-4 shadow-xl ring-1 ring-ui-border">
      <p className="font-semibold">Delete project?</p>
      <p className="mt-1 text-ui-sm text-ui-foreground-muted">
        This cannot be undone.
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <Button size="xs">Cancel</Button>
        <Button intent="danger" size="xs">
          Delete
        </Button>
      </div>
    </div>
  ),
  demo: demo({
    controls: {
      title: text("Edit profile"),
      description: text("Your name is visible to everyone in the workspace."),
      size: choice(["sm", "md", "lg"], "md"),
      dismissible: toggle(true, true),
    },
    render: (props) => <Opener {...props} />,
    code: (attributes) =>
      element(
        "Dialog",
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
      title: "Confirming",
      about:
        "For a decision that cannot be undone, use the alertdialog role and name the action on the button.",
      file: "confirm",
      Show: Confirm,
    },
    {
      title: "A form",
      about:
        "Point focus at the first input. An open Select closes before the dialog does.",
      file: "form",
      Show: Form,
    },
  ],
};
