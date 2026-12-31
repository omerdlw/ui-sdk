import { ContextMenu } from "@omerdlw/ui-sdk";
import { useState } from "react";

import { EditIcon, TrashIcon } from "../../icons";

export default function Context() {
  const [done, setDone] = useState("Right click here");
  return (
    <ContextMenu
      aria-label="Project"
      header="Project Atlas"
      items={[
        {
          label: "Rename",
          icon: <EditIcon />,
          onSelect: () => setDone("Renamed"),
        },
        "divider",
        {
          label: "Delete",
          icon: <TrashIcon />,
          danger: true,
          onSelect: () => setDone("Deleted"),
        },
      ]}
    >
      <div className="grid h-32 w-64 place-items-center rounded-ui-lg border border-dashed border-ui-border text-ui-md text-ui-foreground-muted">
        {done}
      </div>
    </ContextMenu>
  );
}
