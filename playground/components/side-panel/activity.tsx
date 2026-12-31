import { Button, SidePanel } from "@omerdlw/ui-sdk";
import { useState } from "react";

const activity = [
  ["Sofia Marino", "Approved the March invoice"],
  ["Jonas Weber", "Added two files to the brief"],
  ["Amara Okafor", "Moved the launch to 14 April"],
  ["Lucas Silva", "Left a comment on pricing"],
];

/**
 * This guide makes way for every panel, with
 * `lg:pl-(--ui-panel-left,0px) lg:pr-(--ui-panel-right,0px)` on what holds it.
 */
export default function Activity() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(!open)}>
        {open ? "Hide activity" : "Show activity"}
      </Button>
      <SidePanel
        description="The page stays in use beside it."
        onClose={() => setOpen(false)}
        open={open}
        title="Activity"
      >
        <ul className="divide-y divide-ui-border">
          {activity.map(([name, what]) => (
            <li className="py-3" key={name}>
              <p className="font-semibold">{name}</p>
              <p className="text-ui-foreground-muted">{what}</p>
            </li>
          ))}
        </ul>
      </SidePanel>
    </>
  );
}
