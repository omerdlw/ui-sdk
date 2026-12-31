import { Button } from "@omerdlw/ui-sdk";

export default function Moments() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        motion={{
          root: {
            hover: { y: -3, spring: "snappy" },
            press: { scale: 0.92, y: 0 },
          },
        }}
      >
        Lifts on hover
      </Button>
      <Button motion={false}>Never moves</Button>
    </div>
  );
}
