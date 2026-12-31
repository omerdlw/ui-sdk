import { Rating } from "@omerdlw/ui-sdk";

export default function Average() {
  return (
    <div className="flex items-center gap-3">
      <Rating aria-label="Average rating" readOnly value={4.3} />
      <span className="tabular-nums">4.3</span>
      <span className="text-ui-foreground-muted">1,284 reviews</span>
    </div>
  );
}
