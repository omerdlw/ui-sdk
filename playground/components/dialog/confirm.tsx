import { Button, Dialog } from "@omerdlw/ui-sdk";
import { useState } from "react";

export default function Confirm() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button intent="danger" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <Dialog
        description="All 12 environments and their data are deleted. This cannot be undone."
        footer={
          <>
            <Button onClick={close}>Keep project</Button>
            <Button intent="danger" onClick={close}>
              Delete project
            </Button>
          </>
        }
        onClose={close}
        open={open}
        role="alertdialog"
        size="sm"
        title="Delete “Customer portal”?"
      />
    </>
  );
}
