import { Segmented, Slider, UIProvider } from "@omerdlw/ui-sdk";
import { useState } from "react";

const views = [
  { label: "Overview", value: "overview" },
  { label: "Activity", value: "activity" },
  { label: "Members", value: "members" },
];

export default function Tempo() {
  const [tempo, setTempo] = useState(2);
  return (
    <div className="grid justify-items-center gap-6">
      <UIProvider tempo={tempo}>
        <Segmented aria-label="View" defaultValue="overview" items={views} />
      </UIProvider>
      <div className="flex items-center gap-3">
        <Slider
          aria-label="Tempo"
          max={4}
          min={0.5}
          onChange={setTempo}
          step={0.5}
          value={tempo}
        />
        <span className="w-24 tabular-nums">Tempo {tempo}</span>
      </div>
    </div>
  );
}
