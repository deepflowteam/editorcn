<!--
  @component
  **Ask AI** for the bubble menu, port of the React `AiBubbleButton`. Opens
  the AI menu over the selection (and hides the bubble menu). Renders nothing
  when the editor has no `Ai` extension.

  Props: `ToolbarComponentProps` (`class` on the button, `editor`, else the
  `ToolbarProvider`'s), plus `label` (default `labels.aiAsk`).
-->
<script lang="ts" module>
  import type { ToolbarComponentProps } from "../core/types";

  export interface AiBubbleButtonProps extends ToolbarComponentProps {
    label?: string;
  }
</script>

<script lang="ts">
  import Sparkles from "@lucide/svelte/icons/sparkles";

  import { useToolbar, useToolbarEditor } from "../core/context";
  import { extensionPresent } from "../core/detection";
  import { useEditorState } from "../core/editor-state.svelte";
  import Button from "../ui/button.svelte";
  import { cn } from "../ui/utils";

  let {
    class: className,
    editor: editorProp,
    label,
  }: AiBubbleButtonProps = $props();

  const toolbar = useToolbar();
  const editor = useToolbarEditor(() => editorProp);
  const present = useEditorState(
    () => editor.current,
    (edit) => extensionPresent(edit, "ai")
  );
</script>

{#if editor.current && present.current}
  <Button
    class={cn("ext-ai-bubble-btn", className)}
    onclick={() => editor.current?.commands.aiOpen()}
    onmousedown={(event) => event.preventDefault()}
  >
    <Sparkles />
    {label ?? toolbar.labels.aiAsk}
  </Button>
{/if}
