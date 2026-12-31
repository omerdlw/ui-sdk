import { Field, Select } from "@omerdlw/ui-sdk";

const countries = [
  "Australia",
  "Brazil",
  "Canada",
  "France",
  "Germany",
  "India",
  "Japan",
  "Mexico",
  "Netherlands",
  "Norway",
  "Singapore",
  "South Africa",
  "Spain",
  "Türkiye",
  "United Kingdom",
  "United States",
].map((country) => ({ label: country, value: country }));

export default function Country() {
  return (
    <Field
      className="w-full max-w-sm"
      description="It decides the currency and the tax."
      label="Country of registration"
    >
      <Select
        items={countries}
        placeholder="Choose a country"
        searchable
        width="full"
      />
    </Field>
  );
}
