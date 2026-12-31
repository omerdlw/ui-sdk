import { Input, Segmented, Select, Slider, Switch } from "@omerdlw/ui-sdk";

import { useGlass } from "../liquid";
import { LOOKS } from "../looks";
import type { Control, Controls, Values } from "./controls";

const SHORT = 16;

const itemsOf = (options: readonly string[]) =>
  options.map((option) => ({ label: option, value: option }));

function Handle({
  control,
  name,
  onChange,
  value,
}: {
  control: Control;
  name: string;
  onChange: (value: string | boolean | number) => void;
  value: string | boolean | number | undefined;
}) {
  const [glass] = useGlass();
  switch (control.kind) {
    case "toggle":
      return (
        <Switch
          aria-label={name}
          checked={value === true}
          onChange={onChange}
          size="sm"
        />
      );
    case "text":
      return (
        <Input
          aria-label={name}
          look={glass ? undefined : LOOKS.input}
          width="full"
          onChange={(event) => onChange(event.target.value)}
          size="sm"
          value={String(value)}
        />
      );
    case "amount":
      return (
        <div className={glass ? "grid gap-1" : "slider"}>
          <Slider
            aria-label={name}
            look={glass ? undefined : LOOKS.slider}
            max={control.max}
            min={control.min}
            onChange={onChange}
            step={control.step}
            value={Number(value)}
            width="full"
          />
          <span aria-hidden className={glass ? "field-label -order-1" : ""}>
            {name}
          </span>
          {!glass && <output>{value}</output>}
        </div>
      );
    case "choice": {
      const props = {
        "aria-label": name,
        items: itemsOf(control.options),
        onChange,
        size: "sm",
        value: String(value),
      } as const;
      return control.options.join("").length <= SHORT ? (
        <Segmented
          {...props}
          look={glass ? undefined : LOOKS.segmented}
          width="full"
        />
      ) : (
        <Select
          {...props}
          look={glass ? undefined : LOOKS.input}
          width="full"
        />
      );
    }
  }
}

export function Customize({
  controls,
  onChange,
  values,
}: {
  controls: Controls;
  onChange: (name: string, value: string | boolean | number) => void;
  values: Values;
}) {
  return (
    <section aria-labelledby="customize" className="contents">
      <h2 className="sr-only" id="customize">
        Customize
      </h2>
      {Object.entries(controls).map(([name, control]) =>
        control.kind === "toggle" || control.kind === "amount" ? (
          <div
            className={control.kind === "toggle" ? "switch" : "min-w-0"}
            key={name}
          >
            {control.kind === "toggle" && <span aria-hidden>{name}</span>}
            <Handle
              control={control}
              name={name}
              onChange={(value) => onChange(name, value)}
              value={values[name]}
            />
          </div>
        ) : (
          <div className="grid min-w-0 gap-2" key={name}>
            <span aria-hidden className="field-label">
              {name}
            </span>
            <Handle
              control={control}
              name={name}
              onChange={(value) => onChange(name, value)}
              value={values[name]}
            />
          </div>
        ),
      )}
    </section>
  );
}
