import type { HTMLAttributes } from "svelte/elements";
export interface OverlayProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
}
declare const Overlay: import("svelte").Component<OverlayProps, {}, "ref">;
type Overlay = ReturnType<typeof Overlay>;
export default Overlay;
