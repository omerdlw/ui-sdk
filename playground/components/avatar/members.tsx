import { Avatar } from "@omerdlw/ui-sdk";

const members = [
  { name: "Sofia Marino", role: "Administrator" },
  { name: "Daniel Okafor", role: "Editor" },
  { name: "Mei Tanaka", role: "Viewer" },
];

export default function Members() {
  return (
    <ul className="w-full max-w-sm divide-y divide-ui-border">
      {members.map(({ name, role }) => (
        <li className="flex items-center gap-3 py-3" key={name}>
          <Avatar aria-hidden name={name} />
          <span className="mr-auto font-medium">{name}</span>
          <span className="text-ui-foreground-muted">{role}</span>
        </li>
      ))}
    </ul>
  );
}
