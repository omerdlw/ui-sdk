import { Field, Input } from "@omerdlw/ui-sdk";

export default function Password() {
  return (
    <Field
      className="w-full max-w-sm"
      description="At least 12 characters."
      label="New password"
    >
      <Input autoComplete="new-password" type="password" width="full" />
    </Field>
  );
}
