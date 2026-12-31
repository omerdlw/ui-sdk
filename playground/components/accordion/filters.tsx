import { Accordion, Checkbox } from "@omerdlw/ui-sdk";

const Choices = ({ names }: { names: readonly string[] }) => (
  <div className="grid justify-items-start gap-2">
    {names.map((name) => (
      <Checkbox key={name} size="sm">
        {name}
      </Checkbox>
    ))}
  </div>
);

export default function Filters() {
  return (
    <Accordion
      className="max-w-60"
      defaultValue={["size"]}
      items={[
        {
          value: "size",
          label: "Size",
          content: <Choices names={["Small", "Medium", "Large"]} />,
        },
        {
          value: "colour",
          label: "Colour",
          content: <Choices names={["Black", "Sand"]} />,
        },
      ]}
      multiple
      size="sm"
    />
  );
}
