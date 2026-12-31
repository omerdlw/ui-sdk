import { Field, Select } from "@omerdlw/ui-sdk";
import { useState } from "react";

const people = [
  "Amara Nwosu",
  "Daniel Okafor",
  "Elif Yıldız",
  "Hugo Lindqvist",
  "Mei Tanaka",
  "Sofia Marino",
].map((name) => ({ label: name, value: name }));

export default function Reviewers() {
  const [chosen, setChosen] = useState<readonly string[]>([
    "Daniel Okafor",
    "Elif Yıldız",
    "Mei Tanaka",
  ]);
  return (
    <Field
      className="w-full max-w-sm"
      description="Each of them has to approve."
      label="Reviewers"
    >
      <Select
        items={people}
        multiple
        onChange={setChosen}
        placeholder="Choose reviewers"
        searchable
        value={chosen}
        width="full"
      />
    </Field>
  );
}
