import { Button, Tooltip } from "@omerdlw/ui-sdk";

import { CopyIcon, EditIcon, ShareIcon, TrashIcon } from "../../icons";

const actions = [
  { icon: <EditIcon />, name: "Edit" },
  { icon: <CopyIcon />, name: "Duplicate" },
  { icon: <ShareIcon />, name: "Share" },
  { icon: <TrashIcon />, name: "Delete" },
];

export default function Toolbar() {
  return (
    <div aria-label="Document" className="flex gap-1" role="group">
      {actions.map(({ icon, name }) => (
        <Tooltip content={name} key={name}>
          <Button aria-label={name} icon intent="ghost">
            {icon}
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}
