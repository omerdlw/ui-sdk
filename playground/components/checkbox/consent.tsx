import { Button, Checkbox, Field } from "@omerdlw/ui-sdk";
import { useState } from "react";

export default function Consent() {
  const [accepted, setAccepted] = useState(false);
  const [sent, setSent] = useState(false);

  return (
    <div className="grid gap-4">
      <Field error={sent && !accepted && "Accept the agreement to continue."}>
        <Checkbox checked={accepted} onChange={setAccepted}>
          I have read the data processing agreement
        </Checkbox>
      </Field>
      <Button intent="primary" onClick={() => setSent(true)}>
        Create account
      </Button>
    </div>
  );
}
