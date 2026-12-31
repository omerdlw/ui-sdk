import { Button, Dialog, Field, Input, Select } from "@omerdlw/ui-sdk";
import { useRef, useState } from "react";

const roles = [
  { label: "Viewer", value: "viewer" },
  { label: "Editor", value: "editor" },
  { label: "Administrator", value: "admin" },
];

export default function Form() {
  const [open, setOpen] = useState(false);
  const email = useRef<HTMLInputElement>(null);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Invite member</Button>
      <Dialog
        description="They receive an email with a link to join."
        focus={email}
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button intent="primary" onClick={close}>
              Send invitation
            </Button>
          </>
        }
        onClose={close}
        open={open}
        title="Invite member"
      >
        <div className="grid gap-5">
          <Field label="Email" required>
            <Input
              placeholder="name@company.com"
              ref={email}
              type="email"
              width="full"
            />
          </Field>
          <Field label="Role">
            <Select defaultValue="viewer" items={roles} width="full" />
          </Field>
        </div>
      </Dialog>
    </>
  );
}
