import { Button, Tooltip } from "@omerdlw/ui-sdk";

import { PlusIcon, ShareIcon } from "../../icons";

export default function Icons() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button intent="primary">
        <PlusIcon />
        Invite member
      </Button>
      <Tooltip content="Share">
        <Button aria-label="Share" icon>
          <ShareIcon />
        </Button>
      </Tooltip>
    </div>
  );
}
