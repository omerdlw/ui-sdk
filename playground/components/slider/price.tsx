import { Field, Slider } from "@omerdlw/ui-sdk";
import { useState } from "react";

const dollars = (value: number) => `$${value.toLocaleString("en-US")}`;

export default function Price() {
  const [[from, to], setPrice] = useState<readonly [number, number]>([
    400, 1600,
  ]);
  return (
    <Field
      className="w-full max-w-sm"
      description={`${dollars(from)} to ${dollars(to)}`}
      label="Price"
    >
      <Slider
        bubble
        format={dollars}
        labels={["Lowest price", "Highest price"]}
        max={2000}
        onChange={setPrice}
        range
        step={50}
        value={[from, to]}
        width="full"
      />
    </Field>
  );
}
