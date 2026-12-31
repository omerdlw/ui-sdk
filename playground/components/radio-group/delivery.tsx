import { Field, RadioGroup } from "@omerdlw/ui-sdk";
import { useState } from "react";

const option = (name: string, time: string, price: string) => (
  <span>
    {name}
    <span className="block text-ui-sm text-ui-foreground-muted">
      {time}, {price}
    </span>
  </span>
);

const speeds = [
  { label: option("Standard", "3 to 5 days", "free"), value: "standard" },
  { label: option("Express", "1 to 2 days", "$12.00"), value: "express" },
];

export default function Delivery() {
  const [speed, setSpeed] = useState<string>("standard");
  return (
    <Field label="Delivery">
      <RadioGroup items={speeds} onChange={setSpeed} value={speed} />
    </Field>
  );
}
