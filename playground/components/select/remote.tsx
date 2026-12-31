import { Field, Select } from "@omerdlw/ui-sdk";

const PEOPLE = [
  ["Sofia Marino", "Design"],
  ["Daniel Okafor", "Engineering"],
  ["Mei Tanaka", "Engineering"],
  ["Lucas Weber", "Finance"],
  ["Amara Nwosu", "Support"],
  ["Elif Kaya", "Design"],
].map(([name = "", team]) => ({ value: name, label: name, description: team }));

/** Stands in for a request to a server. */
const findPeople = async (query: string) => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return PEOPLE.filter(({ label }) =>
    label.toLowerCase().includes(query.toLowerCase()),
  );
};

export default function Remote() {
  return (
    <Field className="w-full max-w-xs" label="Owners">
      <Select
        defaultValue={["Ada Lindqvist"]}
        items={[{ value: "Ada Lindqvist", label: "Ada Lindqvist" }]}
        multiple
        placeholder="Nobody yet"
        search={findPeople}
        width="full"
      />
    </Field>
  );
}
