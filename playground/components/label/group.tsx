import { Label, RadioGroup } from "@omerdlw/ui-sdk";

const formats = [
  { label: "PDF", value: "pdf" },
  { label: "CSV", value: "csv" },
  { label: "Excel", value: "xlsx" },
];

export default function Group() {
  return (
    <div className="grid gap-3">
      <Label id="format">Export format</Label>
      <RadioGroup
        aria-labelledby="format"
        defaultValue="pdf"
        items={formats}
        layout="row"
      />
    </div>
  );
}
