import { Input } from "@omerdlw/ui-sdk";

export default function Adornments() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Input
        aria-label="Search orders"
        placeholder="Search orders"
        type="search"
        width="full"
      />
      <Input
        aria-label="Email"
        placeholder="name@company.com"
        type="email"
        width="full"
      />
      <Input
        aria-label="Workspace address"
        defaultValue="acme"
        end=".example.com"
        width="full"
      />
    </div>
  );
}
