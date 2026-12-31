import { Button, toast } from "@omerdlw/ui-sdk";

export default function Kinds() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button onClick={() => toast("Link copied")}>Neutral</Button>
      <Button
        onClick={() =>
          toast.success("Saved", { description: "Everyone can see it now." })
        }
      >
        Success
      </Button>
      <Button
        onClick={() =>
          toast.danger("Could not save", {
            action: {
              label: "Try again",
              onClick: () => toast.success("Saved"),
            },
            id: "save",
          })
        }
      >
        With an action
      </Button>
    </div>
  );
}
