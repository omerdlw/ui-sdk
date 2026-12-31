import { Field, Textarea } from "@omerdlw/ui-sdk";

export default function Feedback() {
  return (
    <Field
      className="w-full max-w-sm"
      description="The team reads every message."
      label="Feedback"
    >
      <Textarea
        count
        defaultValue="The new billing page is much easier to read."
        maxLength={200}
        maxRows={6}
        rows={2}
        width="full"
      />
    </Field>
  );
}
