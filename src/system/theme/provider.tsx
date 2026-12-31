import { useMotionTokens } from "@omerdlw/core/theme";
import { useReducedMotion } from "@omerdlw/motion/react";
import { createContext, type ReactNode, use, useEffect, useMemo } from "react";

import type { Framework } from "../../core";
import { type Clock, SPRINGS, type Springs } from "../motion";
import {
  type ComponentSpec,
  resolveComponent,
  type ResolvedComponent,
  type Theme,
} from "./component";

/** Glass in place of the default look: laid over it, and under a product's themes. */
export interface Liquid {
  readonly themes: readonly Theme[];
  /** Starts what draws the glass; returns what stops it. */
  readonly mount: () => () => void;
}

interface Product {
  readonly themes: readonly Theme[];
  readonly liquid: Liquid | undefined;
  readonly springs: Springs;
  readonly tempo: number | undefined;
  readonly framework: Framework | undefined;
  readonly resolved: Map<ComponentSpec, ResolvedComponent>;
}

const product = (
  themes: Product["themes"],
  springs: Springs,
  tempo: Product["tempo"],
  framework: Product["framework"],
  liquid: Product["liquid"],
): Product => ({
  themes,
  springs,
  tempo,
  framework,
  liquid,
  resolved: new Map(),
});

const ProductContext = createContext(
  product([], SPRINGS, undefined, undefined, undefined),
);

export interface UIProviderProps {
  readonly children?: ReactNode;
  /** Laid over the themes of any provider above. */
  readonly themes?: readonly Theme[];
  /** Redefines the named springs for everything below. */
  readonly springs?: Partial<Springs>;
  /** Multiplies every duration: 2 is half speed. Follows the framework's when left out. */
  readonly tempo?: number;
  /** Lets its server resize every picture below. */
  readonly framework?: Framework;
  /** Turns everything below to glass; `false` turns it off again. */
  readonly liquid?: Liquid | false;
}

export function UIProvider({
  children,
  framework,
  liquid,
  springs,
  tempo,
  themes,
}: UIProviderProps) {
  const above = use(ProductContext);
  const value = useMemo(
    () =>
      product(
        themes ? [...above.themes, ...themes] : above.themes,
        springs ? { ...above.springs, ...springs } : above.springs,
        tempo ?? above.tempo,
        framework ?? above.framework,
        liquid === undefined ? above.liquid : liquid || undefined,
      ),
    [above, framework, liquid, springs, tempo, themes],
  );
  useEffect(() => (liquid ? liquid.mount() : undefined), [liquid]);
  return <ProductContext value={value}>{children}</ProductContext>;
}

function resolvedOf(
  { liquid, resolved, themes }: Product,
  spec: ComponentSpec,
): ResolvedComponent {
  const known = resolved.get(spec);
  if (known) return known;
  const next = resolveComponent(spec, [...(liquid?.themes ?? []), ...themes]);
  resolved.set(spec, next);
  return next;
}

export function useResolved(spec: ComponentSpec): ResolvedComponent {
  return resolvedOf(use(ProductContext), spec);
}

export const useLiquid = () => use(ProductContext).liquid !== undefined;

export const useFramework = () => use(ProductContext).framework;

export function useClock(still: boolean): Clock {
  const { springs, tempo } = use(ProductContext);
  const framework = useMotionTokens();
  const prefersReduced = useReducedMotion();
  const reduced = prefersReduced || framework.reduced;
  return {
    springs,
    tempo: tempo ?? framework.tempo,
    mode: still ? "still" : reduced ? "reduced" : "full",
  };
}
