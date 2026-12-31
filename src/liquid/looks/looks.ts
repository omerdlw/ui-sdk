import type { Theme } from "../../system";
import { content } from "./content";
import { controls } from "./controls";
import { floating } from "./floating";
import { thumbs } from "./thumbs";
import { tracks } from "./tracks";

export const looks: readonly Theme[] = [
  ...content,
  ...controls,
  ...floating,
  ...tracks,
  ...thumbs,
];
