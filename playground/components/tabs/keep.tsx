import { Field, Input, Tabs, Textarea } from "@omerdlw/ui-sdk";

export default function Keep() {
  return (
    <Tabs
      aria-label="Message"
      className="w-full max-w-sm"
      items={[
        {
          value: "message",
          label: "Message",
          content: (
            <Field label="Message">
              <Textarea placeholder="Write, then look at the other tab" />
            </Field>
          ),
        },
        {
          value: "details",
          label: "Details",
          content: (
            <Field label="Subject">
              <Input width="full" />
            </Field>
          ),
        },
      ]}
      keep
      size="sm"
      width="full"
    />
  );
}
