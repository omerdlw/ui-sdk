import { Button, Progress } from "@omerdlw/ui-sdk";
import { useEffect, useState } from "react";

export default function Upload() {
  const [sent, setSent] = useState(20);

  useEffect(() => {
    if (sent >= 100) return;
    const timer = setTimeout(() => setSent(Math.min(sent + 16, 100)), 900);
    return () => clearTimeout(timer);
  }, [sent]);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex justify-between">
        <span id="upload">annual-report.pdf</span>
        <span className="text-ui-foreground-muted tabular-nums">{sent}%</span>
      </div>
      <Progress aria-labelledby="upload" value={sent} />
      <Button
        className="mt-2 justify-self-start"
        onClick={() => setSent(0)}
        size="sm"
      >
        Upload again
      </Button>
    </div>
  );
}
