type Props = Record<PropertyKey, unknown>;

const isHandler = (
  key: PropertyKey,
  value: unknown
): value is (event: Event) => void =>
  typeof key === "string" &&
  key.startsWith("on") &&
  typeof value === "function";

/**
 * Merges props from left to right. Event handlers (`on*`) present on both
 * sides are chained instead of replaced; any other later value wins. Used to
 * combine a trigger's props (tooltip, popover) with a control's own handlers.
 * Symbol keys are kept: bits-ui passes its element refs as Svelte attachments
 * under symbol keys, and dropping them leaves popups without an anchor.
 */
export const mergeProps = (...sources: Props[]): Props => {
  const merged: Props = {};
  for (const source of sources) {
    for (const key of Reflect.ownKeys(source)) {
      const value = source[key];
      const previous = merged[key];
      if (isHandler(key, value) && isHandler(key, previous)) {
        merged[key] = (event: Event) => {
          previous(event);
          value(event);
        };
      } else if (value !== undefined) {
        merged[key] = value;
      }
    }
  }
  return merged;
};
