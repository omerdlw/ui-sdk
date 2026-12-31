import { Field, Rating } from "@omerdlw/ui-sdk";
import { useState } from "react";

const WORDS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

export default function Review() {
  const [stars, setStars] = useState<number | null>(4);
  return (
    <Field
      description={stars === null ? "Not rated yet" : WORDS[stars - 1]}
      label="How was your support experience?"
    >
      <Rating onChange={setStars} size="lg" value={stars} />
    </Field>
  );
}
