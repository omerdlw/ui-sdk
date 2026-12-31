import type { Liquid } from "../system";
import { mountLiquid } from "./engine";
import { looks } from "./looks";

/** Hand it to a provider's `liquid`, and what is below turns to glass. */
export const liquid: Liquid = { mount: mountLiquid, themes: looks };
