import { Avatar, Tabs } from "@omerdlw/ui-sdk";

const Label = ({ count, name }: { count: number; name: string }) => (
  <>
    {name}
    <span className="text-ui-foreground-muted tabular-nums">{count}</span>
  </>
);

export default function Project() {
  return (
    <Tabs
      aria-label="Project"
      className="w-full max-w-md"
      items={[
        {
          value: "members",
          label: <Label count={2} name="Members" />,
          content: (
            <ul className="grid gap-3">
              {["Sofia Marino", "Daniel Okafor"].map((name) => (
                <li className="flex items-center gap-3" key={name}>
                  <Avatar name={name} size="sm" />
                  {name}
                </li>
              ))}
            </ul>
          ),
        },
        {
          value: "invites",
          label: <Label count={0} name="Invites" />,
          content: "Nobody is waiting for an answer.",
        },
        { value: "audit", label: "Audit log", content: null, disabled: true },
      ]}
      variant="pill"
    />
  );
}
