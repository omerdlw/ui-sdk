import { Field, Select, Switch } from "@omerdlw/ui-sdk";
import { useState } from "react";

const frequencies = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
];

export default function Dependent() {
  const [on, setOn] = useState(true);
  return (
    <div className="grid w-full max-w-md gap-6">
      <Field label="Email digest" layout="row">
        <Switch checked={on} onChange={setOn} />
      </Field>
      <Field disabled={!on} label="Frequency" layout="row">
        <Select defaultValue="weekly" items={frequencies} />
      </Field>
    </div>
  );
}
