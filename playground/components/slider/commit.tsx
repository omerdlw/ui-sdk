import { Field, Slider } from "@omerdlw/ui-sdk";
import { useState } from "react";

export default function Commit() {
  const [seats, setSeats] = useState(25);
  const [saved, setSaved] = useState(25);
  return (
    <Field
      className="w-full max-w-sm"
      description={`${seats} seats chosen, ${saved} saved`}
      label="Team size"
    >
      <Slider
        max={100}
        min={5}
        onChange={setSeats}
        onCommit={setSaved}
        step={5}
        value={seats}
        width="full"
      />
    </Field>
  );
}
