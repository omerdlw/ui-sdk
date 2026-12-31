import { defineMaterials, type Material } from "@omerdlw/glass";

/**
 * Bends at the edge and never blurs. The curves and the numbers were read off
 * Apple's own controls on iOS 27, by how far each point of the page behind them
 * is moved: a quarter circle, strongest at the very edge.
 */
const GLASS: Material = {
  ior: 1.5,
  /** No colour split: over many lenses it costs most of a frame. */
  abbe: 0,
  profile: { pull: "round" },
  bezel: { share: 0.36, min: 6, max: 20 },
  reach: 1.8,
  bend: 1,
  frost: { small: 0, large: 0 },
  /** The rim is the colour behind it, lifted. White light only adds to that. */
  edge: { gain: 2.1, blur: 0 },
};

const CLEAR: Material = {
  ...GLASS,
  edge: { gain: 1.35, blur: 0 },
  toned: false,
};

/**
 * From the edge to the middle. The rim looks far inwards, so it mirrors what
 * lies beyond the gap: a hairline in the colour of the track, all the way
 * around. Below it a wide slope looks outwards and shows what is there smaller.
 */
const LOUPE = [
  1, 0.42, -0.2, -0.37, -0.46, -0.53, -0.555, -0.52, -0.475, -0.43, -0.39,
  -0.355, -0.33, -0.3, -0.27, -0.25, -0.22, -0.185, -0.135, -0.07, 0,
];

/**
 * The same, but flat where words are. Apple's drop bends what is behind it to
 * its middle and leaves its label alone; one lens cannot tell the two apart, so
 * this one is done bending before it gets to the letters. Shares of its depth,
 * which is a share of its height: every size looks the same.
 */
const RING = [
  1, 0.42, -0.2, -0.37, -0.45, -0.47, -0.43, -0.36, -0.27, -0.19, -0.11, -0.05,
  -0.02, 0, 0, 0, 0, 0, 0, 0, 0,
];

/** Bent all the way to its middle: what slides inside a track. */
const BENT: Material = {
  ...CLEAR,
  profile: { pull: LOUPE },
  bezel: { share: 0.5, min: 4, max: 40 },
  reach: 0.37,
};

export const MATERIALS = defineMaterials({
  glass: GLASS,
  /** A large sheet pulls harder at its edge than a control does. */
  pane: { ...GLASS, reach: 3 },
  /** Flat, with an edge that folds what enters it: a slider's thumb. */
  rod: { ...CLEAR, bezel: { share: 0.18, min: 3, max: 20 }, reach: 1.6 },
  loupe: BENT,
  /** Only one is ever on the move, so it can afford to split colours. */
  drop: { ...BENT, profile: { pull: RING }, abbe: 12 },
  /** Inside glass it sees through to nothing, which split colours fill with grey. */
  nested: { ...BENT, profile: { pull: RING } },
});

export type MaterialName = keyof typeof MATERIALS;

/** What is glass all day: panels, controls, and what a thumb runs on. */
export const SURFACES = ".ui-glass, .ui-glass-sheer, .ui-glass-bed";
export const FLOATING = ".ui-glass";
const FILTERED = ".ui-glass, .ui-glass-sheer";
/** On glass that goes without a lens. */
export const PLAIN = "data-ui-glass-plain";

/** A filter inside a filtered surface sees only that surface, so it has none. */
export const isInside = (element: Element) =>
  element.parentElement?.closest(FILTERED) != null;

export function materialOf(element: Element): MaterialName | null {
  if (element.classList.contains("ui-glass-drop"))
    return isInside(element) ? "nested" : "drop";
  if (element.classList.contains("ui-glass-loupe")) return "loupe";
  if (element.classList.contains("ui-glass-clear")) return "rod";
  if (element.hasAttribute(PLAIN)) return null;
  if (element.matches(FLOATING)) return "pane";
  return isInside(element) ? null : "glass";
}
