import { Progress } from "@omerdlw/ui-sdk";

export default function Steps() {
  return (
    <div className="flex items-center gap-4">
      <Progress
        aria-label="Account setup"
        format={(done, of) => `${done} of ${of} steps`}
        max={5}
        shape="ring"
        size="lg"
        value={3}
      />
      <div>
        <p className="font-medium">Set up your account</p>
        <p className="text-ui-foreground-muted">3 of 5 steps complete</p>
      </div>
    </div>
  );
}
