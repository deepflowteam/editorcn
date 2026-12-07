import { Tooltip } from "bits-ui";

export type TooltipTether = Tooltip.Tether<string>;

export const createTooltipTether = (): TooltipTether =>
  Tooltip.createTether<string>();
