type Props = Record<PropertyKey, unknown>;
/**
 * Merges props from left to right. Event handlers (`on*`) present on both
 * sides are chained instead of replaced; any other later value wins. Used to
 * combine a trigger's props (tooltip, popover) with a control's own handlers.
 * Symbol keys are kept: bits-ui passes its element refs as Svelte attachments
 * under symbol keys, and dropping them leaves popups without an anchor.
 */
export declare const mergeProps: (...sources: Props[]) => Props;
export {};
