import { Button, Checkbox, Drawer, Field, Slider } from "@omerdlw/ui-sdk";
import { useState } from "react";

export default function Filters() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Filter orders</Button>
      <Drawer
        description="Only matching orders stay in the list."
        footer={
          <Button intent="primary" onClick={close}>
            Show results
          </Button>
        }
        onClose={close}
        open={open}
        title="Filters"
      >
        <div className="grid gap-6">
          <Field label="Order value">
            <Slider
              bubble
              defaultValue={[100, 750]}
              format={(value) => `$${value}`}
              max={1000}
              range
              step={10}
              width="full"
            />
          </Field>
          <div className="grid gap-3">
            <Checkbox defaultChecked>Paid</Checkbox>
            <Checkbox defaultChecked>Pending</Checkbox>
            <Checkbox>Refunded</Checkbox>
          </div>
        </div>
      </Drawer>
    </>
  );
}
