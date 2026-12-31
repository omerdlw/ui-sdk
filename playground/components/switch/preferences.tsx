import { Field, Switch } from "@omerdlw/ui-sdk";

export default function Preferences() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <Field
        description="Ask for a code at every sign-in."
        label="Two-factor authentication"
        layout="row"
      >
        <Switch defaultChecked />
      </Field>
      <Field
        description="Let colleagues see when you are active."
        label="Show status"
        layout="row"
      >
        <Switch />
      </Field>
    </div>
  );
}
