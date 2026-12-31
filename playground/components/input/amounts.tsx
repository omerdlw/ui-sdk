import { Field, Input } from "@omerdlw/ui-sdk";

export default function Amounts() {
  return (
    <div className="grid w-full max-w-sm gap-5 sm:grid-cols-2">
      <Field label="Amount">
        <Input
          defaultValue="1250.00"
          end="USD"
          inputMode="decimal"
          only="decimal"
          width="full"
        />
      </Field>
      <Field label="Quantity">
        <Input
          defaultValue="10"
          inputMode="numeric"
          only="digits"
          width="full"
        />
      </Field>
    </div>
  );
}
