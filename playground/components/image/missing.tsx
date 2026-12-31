import { Image } from "@omerdlw/ui-sdk";

export default function Missing() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3">
      <Image alt="Product photo" ratio={4 / 3} src={null} />
      <Image
        alt="Floor plan"
        fallback={<span className="text-ui-sm">No floor plan yet</span>}
        ratio={4 / 3}
        src={null}
      />
    </div>
  );
}
