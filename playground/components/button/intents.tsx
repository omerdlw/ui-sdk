import { Button } from "@omerdlw/ui-sdk";

export default function Intents() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button intent="primary">Publish</Button>
      <Button>Save draft</Button>
      <Button intent="ghost">Cancel</Button>
      <Button intent="danger">Delete project</Button>
    </div>
  );
}
