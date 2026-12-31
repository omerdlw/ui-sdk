import { Button, Field, Input, Popover, Select } from "@omerdlw/ui-sdk";
import { useRef } from "react";

const STATES = [
  { value: "open", label: "Open" },
  { value: "paid", label: "Paid" },
] as const;

export default function Filters() {
  const name = useRef<HTMLInputElement>(null);
  return (
    <Popover
      content={(close) => (
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            close();
          }}
        >
          <Field label="Customer">
            <Input ref={name} size="sm" width="full" />
          </Field>
          <Field label="State">
            <Select items={STATES} size="sm" width="full" />
          </Field>
          <Button intent="primary" size="sm" type="submit">
            Apply
          </Button>
        </form>
      )}
      focus={name}
    >
      <Button>Filter</Button>
    </Popover>
  );
}
