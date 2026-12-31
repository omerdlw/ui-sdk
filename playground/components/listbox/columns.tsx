import { Field, Listbox } from "@omerdlw/ui-sdk";
import { useState } from "react";

const columns = [
  { label: "Customer", value: "customer" },
  { label: "Status", value: "status" },
  { label: "Amount", value: "amount" },
  { label: "Due date", value: "due" },
  { label: "Owner", value: "owner" },
] as const;

type Column = (typeof columns)[number]["value"];

export default function Columns() {
  const [shown, setShown] = useState<readonly Column[]>(["customer", "amount"]);
  return (
    <Field
      className="w-full max-w-xs"
      description={`${shown.length} of ${columns.length} columns`}
      label="Columns in the export"
    >
      <Listbox
        items={columns}
        multiple
        onChange={setShown}
        value={shown}
        width="full"
      />
    </Field>
  );
}
