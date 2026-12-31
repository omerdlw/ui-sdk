import { Field, NumberInput } from "@omerdlw/ui-sdk";
import { useState } from "react";

export default function Seats() {
  const [seats, setSeats] = useState<number | null>(5);
  return (
    <Field description={`${(seats ?? 0) * 12} USD a month.`} label="Seats">
      <NumberInput
        format={{ maximumFractionDigits: 0 }}
        max={50}
        min={1}
        onChange={setSeats}
        value={seats}
      />
    </Field>
  );
}
