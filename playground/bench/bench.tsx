import "../styles.css";

import {
  Button,
  Input,
  Menu,
  Segmented,
  Select,
  Slider,
  Switch,
  UIProvider,
} from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";
import { createRoot } from "react-dom/client";

/** `?liquid` turns it to glass, `?moving` slides the picture behind it. */
const asked = new URLSearchParams(location.search);

const plans = [
  { label: "Free", value: "free" },
  { label: "Team", value: "team" },
  { label: "Studio", value: "studio" },
];

/** Drawn once at start: detail everywhere, as in a photograph. */
function photograph(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1600;
  const pen = canvas.getContext("2d")!;
  for (let index = 0; index < 5000; index++) {
    const at = (index * 7919) % 2400;
    const down = (index * 6101) % 1600;
    pen.fillStyle = `hsl(${(index * 47) % 360} 55% ${20 + ((index * 13) % 55)}%)`;
    pen.beginPath();
    pen.arc(at, down, 12 + ((index * 31) % 70), 0, 7);
    pen.fill();
  }
  return canvas.toDataURL("image/jpeg", 0.9);
}

const Row = ({ index }: { index: number }) => (
  <div className="flex flex-wrap items-center gap-4">
    <Button>Watch later {index}</Button>
    <Button intent="primary">Add to list</Button>
    <Input aria-label="Search" placeholder="Search" />
    <Select aria-label="Plan" defaultValue="team" items={plans} />
    <Button icon aria-label="More">
      +
    </Button>
  </div>
);

function Bench() {
  return (
    <UIProvider liquid={asked.has("liquid") && liquid}>
      <style>
        {"@keyframes slide { to { background-position: -600px 0 } }"}
      </style>
      <main
        className="flex min-h-[260vh] flex-col gap-10 p-12"
        style={{
          animation: asked.has("moving")
            ? "slide 4s linear infinite alternate"
            : undefined,
          backgroundImage: `url(${photograph()})`,
          backgroundSize: "2400px 1600px",
        }}
      >
        <Menu
          items={["Edit", "Copy", "Share", "Archive", "Delete"].map(
            (label) => ({ label, onSelect: () => undefined }),
          )}
        >
          <Button id="menu">Open</Button>
        </Menu>
        {Array.from({ length: 6 }, (_, index) => (
          <Row index={index} key={index} />
        ))}
        <div className="flex items-center gap-6">
          <Segmented aria-label="Plan" defaultValue="free" items={plans} />
          <Switch aria-label="Sound" />
          <Slider aria-label="Volume" defaultValue={40} />
        </div>
      </main>
    </UIProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Bench />);
