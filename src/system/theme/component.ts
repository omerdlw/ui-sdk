import {
  type Classes,
  type RecipeDef,
  type RecipeOverride,
  resolveRecipe,
  type SelectionOf,
  type VariantMap,
} from "@omerdlw/core/recipes";
import type { ComponentType } from "react";

import {
  mergeMotion,
  type PartMotion,
  type PartMotionOverride,
} from "../motion";
import { cn } from "../tokens";

interface AnyRecipe {
  readonly base?: Classes;
  readonly variants?: VariantMap;
  readonly compoundVariants?: readonly object[];
  readonly defaultVariants?: object;
}

/** What a component is made of, with the look and motion it has by default. */
interface ComponentInput<
  Part extends string,
  State extends string,
  Variants extends VariantMap,
  Drawn extends string,
> {
  readonly name: string;
  /** The states a part can move with, weakest first. */
  readonly states: readonly State[];
  /** Classes per part. The variants of `root` reach every part. */
  readonly look: { readonly root: RecipeDef<Variants> } & Readonly<
    Record<Part, AnyRecipe>
  >;
  readonly motion: Readonly<
    Partial<Record<NoInfer<Part> | "root", PartMotion<NoInfer<State>>>>
  >;
  /** Contents a product may draw its own way. */
  readonly draw: Readonly<Record<Drawn, ComponentType>>;
}

export interface ComponentSpec {
  readonly name: string;
  readonly states: readonly string[];
  readonly look: Readonly<Record<string, RecipeDef>>;
  readonly motion: Readonly<Record<string, PartMotion<string>>>;
  readonly draw: Readonly<Record<string, ComponentType>>;
}

interface Names {
  readonly part: string;
  readonly state: string;
  readonly drawn: string;
  readonly variants: object;
}

/** A spec that remembers the names of its parts, states and variants. */
export interface Component<N extends Names = Names> extends ComponentSpec {
  readonly _names?: N;
}

type NamesOf<C> = C extends Component<infer N> ? N : never;
export type PartOf<C> = NamesOf<C>["part"];
export type StateOf<C> = NamesOf<C>["state"];
export type DrawnOf<C> = NamesOf<C>["drawn"];
export type VariantsOf<C> = NamesOf<C>["variants"];

export type MotionProp<C> =
  false | Readonly<Partial<Record<PartOf<C>, PartMotionOverride<StateOf<C>>>>>;

export type LookProp<C> = Readonly<Partial<Record<PartOf<C>, Classes>>>;

export interface ThemeConfig<C> {
  /** A string adds classes to a part; an object changes its recipe. */
  readonly look?: Readonly<Partial<Record<PartOf<C>, string | RecipeOverride>>>;
  readonly motion?: MotionProp<C>;
  readonly draw?: Readonly<Partial<Record<DrawnOf<C>, ComponentType>>>;
}

export interface Theme {
  readonly name: string;
  readonly config: ThemeConfig<Component>;
}

type Draw = ComponentSpec["draw"];
type Look = (variants: object, own: Classes) => string;

export interface ResolvedComponent {
  readonly look: Readonly<Record<string, Look>>;
  readonly motion: ComponentSpec["motion"];
  readonly draw: Draw;
}

export function defineComponent<
  const Part extends string,
  const State extends string,
  const Variants extends VariantMap,
  const Drawn extends string,
>(
  input: ComponentInput<Part, State, Variants, Drawn>,
): Component<{
  part: Part | "root";
  state: State;
  drawn: Drawn;
  variants: SelectionOf<Variants>;
}> {
  return input as unknown as ComponentSpec;
}

export function defineTheme<C extends Component>(
  component: C,
  config: ThemeConfig<NoInfer<C>>,
): Theme {
  return { name: component.name, config: config };
}

export function mergeMotionProp(
  base: Readonly<Record<string, PartMotion<string>>>,
  override: MotionProp<Component> | undefined,
): Readonly<Record<string, PartMotion<string>>> {
  if (override === undefined) return base;
  const parts = new Set([...Object.keys(base), ...Object.keys(override)]);
  return Object.fromEntries(
    [...parts].map((part) => [
      part,
      mergeMotion(base[part], override === false ? false : override[part]),
    ]),
  );
}

/** Every class of a later layer beats those of an earlier one. */
function layer(layers: readonly RecipeOverride[]): Look {
  const start = layers.findLastIndex(({ reset }) => reset);
  const kept = layers.slice(Math.max(start, 0));
  const defaultVariants = kept.reduce<object>(
    (defaults, recipe) => ({ ...defaults, ...recipe.defaultVariants }),
    {},
  );
  const recipes = kept.map(
    (recipe) => ({ ...recipe, defaultVariants }) as RecipeDef,
  );
  return (variants, own) =>
    cn(
      recipes.map((recipe) => resolveRecipe(recipe, { ...variants })),
      own,
    );
}

export function resolveComponent(
  spec: ComponentSpec,
  themes: readonly Theme[],
): ResolvedComponent {
  const configs = themes
    .filter(({ name }) => name === spec.name)
    .map(({ config }) => config);

  const look = Object.entries(spec.look).map(([part, base]) => {
    const changes = configs
      .map((config) => config.look?.[part])
      .filter((change) => change !== undefined)
      .map((change) =>
        typeof change === "string" ? { base: change } : change,
      );
    return [part, layer([base, ...changes])] as const;
  });

  return {
    look: Object.fromEntries(look),
    motion: configs.reduce<ComponentSpec["motion"]>(
      (motion, config) => mergeMotionProp(motion, config.motion),
      spec.motion,
    ),
    draw: configs.reduce(
      (draw, config) => ({ ...draw, ...config.draw }) as Draw,
      spec.draw,
    ),
  };
}
