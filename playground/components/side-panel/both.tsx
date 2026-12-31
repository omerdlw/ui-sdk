import { Button, Checkbox, SidePanel } from "@omerdlw/ui-sdk";
import { useState } from "react";

export default function Both() {
  const [filters, setFilters] = useState(false);
  const [details, setDetails] = useState(false);
  return (
    <div className="flex gap-2">
      <Button onClick={() => setFilters(!filters)}>Filters</Button>
      <Button onClick={() => setDetails(!details)}>Order details</Button>
      <SidePanel
        onClose={() => setFilters(false)}
        open={filters}
        side="left"
        size="sm"
        title="Filters"
      >
        <div className="grid gap-3">
          <Checkbox defaultChecked>Paid</Checkbox>
          <Checkbox defaultChecked>Pending</Checkbox>
          <Checkbox>Refunded</Checkbox>
        </div>
      </SidePanel>
      <SidePanel
        onClose={() => setDetails(false)}
        open={details}
        size="sm"
        title="Order #10482"
      >
        Express delivery, placed on 14 March 2026.
      </SidePanel>
    </div>
  );
}
