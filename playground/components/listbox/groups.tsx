import { Field, Listbox } from "@omerdlw/ui-sdk";

export default function Groups() {
  return (
    <Field label="Permissions">
      <Listbox
        defaultValue={["read"]}
        items={[
          {
            label: "Files",
            items: [
              {
                value: "read",
                label: "Read",
                description: "Open and download files",
              },
              {
                value: "write",
                label: "Write",
                description: "Change and delete files",
              },
            ],
          },
          { label: "People", items: [{ value: "invite", label: "Invite" }] },
        ]}
        multiple
      />
    </Field>
  );
}
