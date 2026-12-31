import { Accordion } from "@omerdlw/ui-sdk";

export default function Questions() {
  return (
    <Accordion
      className="max-w-md"
      defaultValue="cancel"
      items={[
        {
          value: "cancel",
          label: "Can I cancel at any time?",
          content: "Yes. Your plan runs until the end of the month you paid.",
        },
        {
          value: "invoice",
          label: "Where are my invoices?",
          content: (
            <>
              Under <strong>Settings, Billing</strong>. We email a copy too.
            </>
          ),
        },
        {
          value: "seats",
          label: "How do I add people?",
          content: "An admin can invite them from the members page.",
        },
      ]}
    />
  );
}
