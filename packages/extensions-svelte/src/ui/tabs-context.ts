/**
 * Context shared by `Tabs` and its parts (`TabsTrigger`, `TabsContent`).
 * `value` is a getter, so readers stay reactive.
 */
import { getContext, hasContext, setContext } from "svelte";

export interface TabsState {
  setValue: (value: string) => void;
  readonly value: string;
}

const key = Symbol("editorcn.extensions.tabs");

export const setTabsContext = (state: TabsState) => setContext(key, state);

export const useTabs = (): TabsState => {
  if (!hasContext(key)) {
    throw new Error("TabsTrigger and TabsContent must be used inside Tabs");
  }
  return getContext<TabsState>(key);
};
