import { Avatar } from "@omerdlw/ui-sdk";

import { pictures } from "../../pictures";

export default function Sources() {
  return (
    <div className="flex items-center gap-4">
      <Avatar name="Sofia Marino" size="lg" src={pictures[0]?.src} />
      <Avatar name="Daniel Okafor" size="lg" src="/missing.png" />
      <Avatar size="lg" />
      <Avatar className="size-20" name="Mei Tanaka" />
    </div>
  );
}
