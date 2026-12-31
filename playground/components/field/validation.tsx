import { Button, Field, Input } from "@omerdlw/ui-sdk";
import { type FormEvent, useState } from "react";

const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value);

export default function Validation() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <form className="grid w-full max-w-sm gap-4" noValidate onSubmit={submit}>
      <Field
        description="We send receipts to this address."
        error={
          sent && !isEmail(email) && "Enter an address like name@company.com."
        }
        label="Billing email"
        required
      >
        <Input
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          value={email}
          width="full"
        />
      </Field>
      <Button intent="primary" type="submit">
        Continue
      </Button>
    </form>
  );
}
