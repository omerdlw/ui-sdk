import { CodeInput, Field } from "@omerdlw/ui-sdk";

export default function Invite() {
  return (
    <Field label="Invitation code">
      <CodeInput
        autoComplete="off"
        defaultValue="TEAM"
        groups={[4, 4]}
        letters
        size="sm"
      />
    </Field>
  );
}
