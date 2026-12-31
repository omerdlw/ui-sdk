import { Field, NumberInput } from "@omerdlw/ui-sdk";

export default function Formats() {
  return (
    <div className="grid w-full max-w-md gap-5 sm:grid-cols-2">
      <Field label="Budget">
        <NumberInput
          defaultValue={1250}
          format={{ currency: "TRY", style: "currency" }}
          locale="tr"
          min={0}
          step={50}
          width="full"
        />
      </Field>
      <Field label="Discount">
        <NumberInput
          defaultValue={0.15}
          format={{ style: "percent" }}
          max={1}
          min={0}
          step={0.05}
          width="full"
        />
      </Field>
    </div>
  );
}
