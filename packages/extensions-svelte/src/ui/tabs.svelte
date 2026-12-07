<!--
  @component
  Uncontrolled tabs, port of the React `Tabs`. Holds the selected value and
  shares it with `TabsList`, `TabsTrigger` and `TabsContent` through context.

  Props: `defaultValue` (required; the initially selected tab, read once),
  every `<div>` attribute, `ref` (bindable), `children` snippet.

  ```svelte
  <Tabs defaultValue="upload">
    <TabsList>
      <TabsTrigger value="upload">Upload</TabsTrigger>
      <TabsTrigger value="url">Link</TabsTrigger>
    </TabsList>
    <TabsContent value="upload">…</TabsContent>
    <TabsContent value="url">…</TabsContent>
  </Tabs>
  ```
-->
<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";

  export interface TabsProps extends HTMLAttributes<HTMLDivElement> {
    defaultValue: string;
    ref?: HTMLDivElement | null;
  }
</script>

<script lang="ts">
  import { untrack } from "svelte";

  import { setTabsContext } from "./tabs-context";
  import { cn } from "./utils";

  let {
    ref = $bindable(null),
    class: className,
    defaultValue,
    children,
    ...restProps
  }: TabsProps = $props();

  // Like React's `useState(defaultValue)`: only the first value is used.
  let value = $state(untrack(() => defaultValue));

  setTabsContext({
    setValue: (next) => {
      value = next;
    },
    get value() {
      return value;
    },
  });
</script>

<div bind:this={ref} class={cn("ext-tabs flex flex-col", className)} {...restProps}>
  {@render children?.()}
</div>
