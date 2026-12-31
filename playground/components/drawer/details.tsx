import { Button, Drawer } from "@omerdlw/ui-sdk";
import { useState } from "react";

const details = [
  ["Order", "#10482"],
  ["Placed", "14 March 2026"],
  ["Carrier", "Express, 1 to 2 days"],
  ["Total", "$248.00"],
];

export default function Details() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Order details</Button>
      <Drawer
        onClose={() => setOpen(false)}
        open={open}
        side="bottom"
        title="Order details"
      >
        <dl className="divide-y divide-ui-border">
          {details.map(([name, value]) => (
            <div className="flex justify-between py-3" key={name}>
              <dt className="text-ui-foreground-muted">{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Drawer>
    </>
  );
}
