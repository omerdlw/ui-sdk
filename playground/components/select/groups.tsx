import { Field, Select } from "@omerdlw/ui-sdk";

export default function Groups() {
  return (
    <Field className="w-full max-w-xs" label="Payout account">
      <Select
        defaultValue="atlas"
        items={[
          {
            label: "Business",
            items: [
              {
                value: "atlas",
                label: "Atlas Studio",
                description: "Euro, ends in 4021",
              },
              {
                value: "harbour",
                label: "Harbour Goods",
                description: "Pound, ends in 7730",
              },
            ],
          },
          {
            label: "Personal",
            items: [
              {
                value: "sofia",
                label: "Sofia Marino",
                description: "Not verified yet",
                disabled: true,
              },
            ],
          },
        ]}
        width="full"
      />
    </Field>
  );
}
