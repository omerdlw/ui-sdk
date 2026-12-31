import { Field, Switch } from "@omerdlw/ui-sdk";

export default function Settings() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <Field
        description="Sign-ins from a new device."
        label="Security alerts"
        layout="row"
      >
        <Switch defaultChecked />
      </Field>
      <Field
        description="A summary of activity every Monday."
        label="Weekly report"
        layout="row"
      >
        <Switch />
      </Field>
      <Field
        description="Available on the Business plan."
        disabled
        label="Audit log"
        layout="row"
      >
        <Switch />
      </Field>
    </div>
  );
}
