import { Avatar, Button, Field, Select, Slider, Switch } from "@omerdlw/ui-sdk";

const roles = [
  { label: "Administrator", value: "admin" },
  { label: "Editor", value: "editor" },
  { label: "Viewer", value: "viewer" },
];

export default function Overview() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <div className="flex items-center gap-3">
        <Avatar aria-hidden name="Sofia Marino" />
        <div className="mr-auto">
          <p className="font-medium">Sofia Marino</p>
          <p className="text-ui-sm text-ui-foreground-muted">
            sofia@example.com
          </p>
        </div>
        <Select
          aria-label="Role"
          defaultValue="editor"
          items={roles}
          size="sm"
        />
      </div>
      <Field
        description="Sign-ins from a new device."
        label="Security alerts"
        layout="row"
      >
        <Switch defaultChecked />
      </Field>
      <Field label="Storage limit">
        <Slider
          bubble
          defaultValue={60}
          format={(value) => `${value} GB`}
          width="full"
        />
      </Field>
      <div className="flex justify-end gap-2">
        <Button>Cancel</Button>
        <Button intent="primary">Save changes</Button>
      </div>
    </div>
  );
}
