import { Segmented } from "@omerdlw/ui-sdk";
import { useState } from "react";

const revenue = { month: "$48,200", quarter: "$139,750", year: "$562,400" };

const periods = [
  { label: "Month", value: "month" },
  { label: "Quarter", value: "quarter" },
  { label: "Year", value: "year" },
] as const;

export default function Report() {
  const [period, setPeriod] = useState<keyof typeof revenue>("quarter");
  return (
    <div className="grid justify-items-center gap-6">
      <Segmented
        aria-label="Period"
        items={periods}
        onChange={setPeriod}
        value={period}
      />
      <p className="text-center">
        <span className="block text-3xl font-semibold tabular-nums">
          {revenue[period]}
        </span>
        <span className="text-ui-foreground-muted">Revenue</span>
      </p>
    </div>
  );
}
