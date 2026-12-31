import { Field, Listbox } from "@omerdlw/ui-sdk";

const environments = [
  { label: "Production", value: "production" },
  { label: "Staging", value: "staging" },
  { label: "Development", value: "development" },
  { disabled: true, label: "Archive", value: "archive" },
];

export default function Single() {
  return (
    <Field className="w-full max-w-xs" label="Environment">
      <Listbox defaultValue="staging" items={environments} width="full" />
    </Field>
  );
}
