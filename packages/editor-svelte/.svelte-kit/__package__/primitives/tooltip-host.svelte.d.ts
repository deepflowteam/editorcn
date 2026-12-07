import type { Snippet } from "svelte";
import type { TooltipTether } from "./tooltip";
type $$ComponentProps = {
    tether: TooltipTether;
    children?: Snippet;
    class?: string;
    side?: "top" | "right" | "bottom" | "left";
    sideOffset?: number;
    align?: "start" | "center" | "end";
    alignOffset?: number;
    delay?: number;
};
declare const TooltipHost: import("svelte").Component<$$ComponentProps, {}, "">;
type TooltipHost = ReturnType<typeof TooltipHost>;
export default TooltipHost;
