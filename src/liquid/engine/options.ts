import { feel, type GlassOptions, type TouchOptions } from "@omerdlw/glass";

import { materialOf, MATERIALS, PLAIN, SURFACES } from "./materials";

/** What the engine writes on an element is its own, and goes with it. */
export const PRIVATE = "--_ui-glass-";

export const GLASS: GlassOptions = {
  selector: `${SURFACES}, .ui-glass-clear`,
  materials: MATERIALS,
  material: materialOf,
  skip: "[data-ui-glass-skip]",
  lazy: "[data-ui-glass-lazy]",
  wake: "[data-ui-glass-wake]",
  active: "data-ui-glass-active",
  live: "data-ui-glass-live",
  attributes: ["class", PLAIN],
  hold: { attribute: "data-moving", mode: "track" },
  light: { source: { x: 0.1, y: -0.3 }, range: [-60, -30], step: 15 },
  store: "ui:glass-maps",
  vars: {
    lens: `${PRIVATE}lens`,
    tone: "--ui-glass-tone",
    bend: "--ui-glass-bend",
    bezel: "--ui-glass-bezel",
    bezelShare: `${PRIVATE}bezel-share`,
    stain: `${PRIVATE}stain`,
    paper: "--color-ui-background",
    lightTurn: `${PRIVATE}light-turn`,
    lightX: `${PRIVATE}light-x`,
    lightY: `${PRIVATE}light-y`,
    glint: () => `${PRIVATE}glint`,
  },
};

/** A spring as a time and a bounce: 0 stops without passing its goal. */
const spring = (seconds: number, bounce: number) =>
  feel(((2 * Math.PI) / seconds) ** 2, 1 - bounce);

export const TOUCH: TouchOptions = {
  selector: ".ui-glass-touch",
  field: ".ui-glass-field",
  off: ":disabled, [aria-disabled='true'], [data-disabled], [data-own-motion]",
  feel: { press: spring(0.38, 0.2), hover: spring(0.38, 0) },
  /**
   * Under a pointer it stays its size. A pixel is too little to grow by: letters
   * stand still and then jump, and its edge flashes.
   */
  grow: { hover: 0, press: 2 },
  glow: {
    flag: "data-ui-glass-glow",
    x: `${PRIVATE}touch-x`,
    y: `${PRIVATE}touch-y`,
    r: `${PRIVATE}touch-r`,
    a: `${PRIVATE}touch-a`,
    wash: `${PRIVATE}wash`,
  },
};
