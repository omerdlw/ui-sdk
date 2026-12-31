import { Avatar, Button, Popover } from "@omerdlw/ui-sdk";

export default function Person() {
  return (
    <Popover
      align="center"
      aria-label="Sofia Marino"
      content={
        <div className="flex items-center gap-3">
          <Avatar name="Sofia Marino" />
          <div className="grid">
            <span className="font-medium">Sofia Marino</span>
            <span className="text-ui-sm text-ui-foreground-muted">
              Designer in Trieste
            </span>
          </div>
        </div>
      }
      side="top"
      size="sm"
    >
      <Button size="sm">Sofia</Button>
    </Popover>
  );
}
