interface Common<Value> {
  readonly initial: Value;
  /** The component's own default, left out of the code. */
  readonly usual: Value;
  /** Not a prop: the demo's code writes it itself. */
  readonly aside?: boolean;
}

export interface Choice<Value extends string = string> extends Common<Value> {
  readonly kind: "choice";
  readonly options: readonly Value[];
}

export interface Toggle extends Common<boolean> {
  readonly kind: "toggle";
}

export interface Words extends Common<string> {
  readonly kind: "text";
}

export interface Amount extends Common<number> {
  readonly kind: "amount";
  readonly min: number;
  readonly max: number;
  readonly step: number;
}

export type Control = Choice | Toggle | Words | Amount;

export const choice = <const Value extends string>(
  options: readonly Value[],
  usual: NoInfer<Value>,
  initial: NoInfer<Value> = usual,
): Choice<Value> => ({ kind: "choice", options, usual, initial });

export const toggle = (initial = false, usual = false): Toggle => ({
  kind: "toggle",
  initial,
  usual,
});

export const text = (initial: string, usual = ""): Words => ({
  kind: "text",
  initial,
  usual,
});

/** The words between the tags. */
export const children = (initial: string): Words => ({
  ...text(initial),
  aside: true,
});

export const amount = (
  [min, max, step]: readonly [number, number, number],
  usual: number,
  initial = usual,
): Amount => ({ kind: "amount", min, max, step, usual, initial });

export const SIZES = ["xs", "sm", "md", "lg"] as const;
export const size = choice(SIZES, "md");
export const width = choice(["auto", "full"], "auto");

export type Controls = Readonly<Record<string, Control>>;

export type ValuesOf<C extends Controls> = {
  readonly [Name in keyof C]: C[Name] extends Common<infer Value>
    ? Value
    : never;
};

export type Values = Readonly<Record<string, string | boolean | number>>;

export const initialOf = (controls: Controls): Values =>
  Object.fromEntries(
    Object.entries(controls).map(([name, { initial }]) => [name, initial]),
  );

/** Writes the props that differ from what the component does by itself. */
export function attributesOf(
  controls: Controls,
  values: Values,
): readonly string[] {
  return Object.entries(controls).flatMap(([name, { aside, usual }]) => {
    const value = values[name];
    if (aside || value === undefined || value === usual) return [];
    if (value === true) return [name];
    if (typeof value === "string" && !value.includes('"'))
      return [`${name}="${value}"`];
    return [
      `${name}={${typeof value === "string" ? JSON.stringify(value) : String(value)}}`,
    ];
  });
}

const indent = (code: string) => code.replace(/^(?=.)/gm, "  ");

/** Lays out an element the way Prettier would. */
export function element(
  name: string,
  attributes: readonly string[],
  inside = "",
): string {
  const line = [name, ...attributes].join(" ");
  const flat = line.length < 64 && !line.includes("\n");
  const open = flat ? line : `${name}\n${indent(attributes.join("\n"))}\n`;
  if (inside === "") return flat ? `<${open} />` : `<${open}/>`;
  const whole = `<${open}>${inside}</${name}>`;
  return whole.length < 72 && !whole.includes("\n")
    ? whole
    : `<${open}>\n${indent(inside)}\n</${name}>`;
}

export interface Demo {
  readonly controls: Controls;
  readonly render: (values: Values) => React.ReactNode;
  readonly code: (attributes: readonly string[], values: Values) => string;
}

/** Ties what a demo draws to the controls that change it. */
export const demo = <const C extends Controls>(input: {
  readonly controls: C;
  readonly render: (values: ValuesOf<C>) => React.ReactNode;
  readonly code: (attributes: readonly string[], values: ValuesOf<C>) => string;
}): Demo => input as unknown as Demo;
