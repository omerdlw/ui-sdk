import { Avatar, Field, Select } from "@omerdlw/ui-sdk";

const members = ["Sofia Marino", "Daniel Okafor", "Mei Tanaka"].map((name) => ({
  label: (
    <span className="flex items-center gap-2">
      <Avatar aria-hidden name={name} size="xs" />
      {name}
    </span>
  ),
  text: name,
  value: name,
}));

export default function Assignee() {
  return (
    <Field className="w-full max-w-xs" label="Assignee">
      <Select defaultValue="Mei Tanaka" items={members} width="full" />
    </Field>
  );
}
