import type { MenuItem } from "./menu";

/** What typing finds a row by. */
export const textOf = ({ label, text }: MenuItem): string =>
  text ?? (typeof label === "string" ? label : "");
