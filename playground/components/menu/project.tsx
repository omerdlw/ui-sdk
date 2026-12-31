import { Button, Dialog, Menu } from "@omerdlw/ui-sdk";
import { useState } from "react";

import { EditIcon, ShareIcon, TrashIcon } from "../../icons";

export default function Project() {
  const [asking, setAsking] = useState(false);
  const close = () => setAsking(false);
  return (
    <>
      <Menu
        items={[
          { label: "Rename", icon: <EditIcon />, shortcut: "⌘R" },
          { label: "Share", icon: <ShareIcon />, disabled: true },
          "divider",
          {
            label: "Delete…",
            icon: <TrashIcon />,
            danger: true,
            onSelect: () => setAsking(true),
          },
        ]}
      >
        <Button>Project</Button>
      </Menu>
      <Dialog
        description="This cannot be undone."
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button intent="danger" onClick={close}>
              Delete
            </Button>
          </>
        }
        onClose={close}
        open={asking}
        role="alertdialog"
        size="sm"
        title="Delete project?"
      />
    </>
  );
}
