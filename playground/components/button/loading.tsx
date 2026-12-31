import { Button } from "@omerdlw/ui-sdk";
import { useState } from "react";

const request = () => new Promise((resolve) => setTimeout(resolve, 2000));

export default function Loading() {
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    await request();
    setSaving(false);
  };

  return (
    <Button intent="primary" loading={saving} onClick={() => void save()}>
      Save changes
    </Button>
  );
}
