import { Button, Menu, Slider, Switch, UIProvider } from "@omerdlw/ui-sdk";
import { liquid } from "@omerdlw/ui-sdk/liquid";

const rooms = ["Kitchen", "Studio", "Garden"].map((label) => ({
  label,
  onSelect: () => undefined,
}));

export default function Liquid() {
  return (
    <UIProvider liquid={liquid}>
      <div className="flex w-full flex-wrap items-center justify-center gap-4 rounded-ui-lg bg-linear-to-br from-sky-400 via-fuchsia-400 to-amber-300 p-10">
        <Menu items={rooms}>
          <Button>Rooms</Button>
        </Menu>
        <Button intent="primary">Play everywhere</Button>
        <Switch aria-label="Shuffle" defaultChecked />
        <div className="w-40">
          <Slider aria-label="Volume" defaultValue={40} />
        </div>
      </div>
    </UIProvider>
  );
}
