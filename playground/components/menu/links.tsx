import { Button, Menu } from "@omerdlw/ui-sdk";

export default function Links() {
  return (
    <Menu
      align="end"
      items={[
        { label: "All components", href: "/components" },
        { label: "Button", href: "/components/button" },
        { label: "Dialog", href: "/components/dialog" },
      ]}
      size="sm"
    >
      <Button size="sm">Go to</Button>
    </Menu>
  );
}
