import { Button, Progress, SidePanel } from "@omerdlw/ui-sdk";
import { useState } from "react";

export default function Player() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(!open)}>Now playing</Button>
      <SidePanel
        aria-label="Now playing"
        onClose={() => setOpen(false)}
        open={open}
        side="bottom"
        size="sm"
      >
        <div className="mx-auto grid w-full max-w-md gap-3 px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold">Northern Lights</p>
              <p className="text-ui-foreground-muted">Amara Okafor</p>
            </div>
            <Button onClick={() => setOpen(false)} size="sm">
              Stop
            </Button>
          </div>
          <Progress aria-label="Played" value={38} />
        </div>
      </SidePanel>
    </>
  );
}
