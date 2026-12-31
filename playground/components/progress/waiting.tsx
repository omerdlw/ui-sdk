import { Progress } from "@omerdlw/ui-sdk";

export default function Waiting() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <span id="sync">Synchronizing records</span>
      <Progress aria-labelledby="sync" value={null} />
    </div>
  );
}
