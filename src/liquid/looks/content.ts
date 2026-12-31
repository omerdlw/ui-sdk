import { avatar, image } from "../../components";
import { defineTheme, type Theme } from "../../system";

/** Not glass, and as round as the glass around it. */
export const content: readonly Theme[] = [
  defineTheme(avatar, { look: { root: "ui-glass-round" } }),
  defineTheme(image, { look: { root: "ui-glass-round" } }),
];
