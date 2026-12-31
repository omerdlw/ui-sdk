import { Field, RadioGroup } from "@omerdlw/ui-sdk";

const roles = [
  { label: "Viewer", value: "viewer" },
  { label: "Editor", value: "editor" },
  { disabled: true, label: "Owner", value: "owner" },
];

export default function Closed() {
  return (
    <Field description="Only an owner can add another owner." label="Role">
      <RadioGroup defaultValue="editor" items={roles} layout="row" />
    </Field>
  );
}
