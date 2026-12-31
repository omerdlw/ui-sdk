import { Checkbox } from "@omerdlw/ui-sdk";
import { useState } from "react";

const permissions = ["View reports", "Edit records", "Manage members"];

export default function Permissions() {
  const [given, setGiven] = useState<readonly string[]>(["View reports"]);
  const all = given.length === permissions.length;

  return (
    <div className="grid gap-3">
      <Checkbox
        checked={all}
        mixed={given.length > 0 && !all}
        onChange={(on) => setGiven(on ? permissions : [])}
      >
        All permissions
      </Checkbox>
      <div className="grid gap-3 pl-7">
        {permissions.map((permission) => (
          <Checkbox
            checked={given.includes(permission)}
            key={permission}
            onChange={(on) =>
              setGiven(
                on
                  ? [...given, permission]
                  : given.filter((other) => other !== permission),
              )
            }
          >
            {permission}
          </Checkbox>
        ))}
      </div>
    </div>
  );
}
