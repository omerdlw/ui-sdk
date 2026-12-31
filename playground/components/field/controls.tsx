import { Field, RadioGroup, Select } from "@omerdlw/ui-sdk";

const regions = [
  { label: "Europe", value: "eu" },
  { label: "North America", value: "na" },
  { label: "Asia Pacific", value: "apac" },
];

const plans = [
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" },
];

export default function Controls() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field description="Where your data is stored." label="Region">
        <Select defaultValue="eu" items={regions} width="full" />
      </Field>
      <Field label="Billing cycle">
        <RadioGroup defaultValue="yearly" items={plans} />
      </Field>
    </div>
  );
}
