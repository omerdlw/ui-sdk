import { CodeInput, Field } from "@omerdlw/ui-sdk";
import { useState } from "react";

export default function Verify() {
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  return (
    <Field
      description="We sent it to your phone."
      error={wrong && "That is not the code. Try again."}
      label="Verification code"
    >
      <CodeInput
        groups={[3, 3]}
        onChange={(next) => {
          setCode(next);
          setWrong(false);
        }}
        onComplete={(whole) => setWrong(whole !== "123456")}
        value={code}
      />
    </Field>
  );
}
