import { Segmented } from "@omerdlw/ui-sdk";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
].map((month) => ({ label: month, value: month }));

export default function Scrolling() {
  return (
    <div className="w-full max-w-sm">
      <Segmented
        aria-label="Month"
        defaultValue="May"
        items={months}
        width="full"
      />
    </div>
  );
}
