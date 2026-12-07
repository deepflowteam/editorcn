<script lang="ts">
  import { getRichTextEditorContext } from "../core/context";
  import { useEditorState } from "../core/editor.svelte";
  import Control from "./control.svelte";
  import type { ControlConfig } from "./controls";
  import { isControlActive, runControl } from "./controls";

  let { config, class: className }: { config: ControlConfig; class?: string } =
    $props();

  const context = getRichTextEditorContext();

  const state = useEditorState(
    () => context.editor,
    (editor) => ({
      active: isControlActive(editor, config),
      disabled: editor ? (config.isDisabled?.(editor) ?? false) : true,
    })
  );

  const label = $derived(context.labels[config.label]);
  const Icon = $derived(context.icons[config.iconKey]);
</script>

<Control
  active={state.current.active}
  disabled={state.current.disabled}
  aria-label={label}
  title={label}
  class={className}
  onclick={() => runControl(context.editor, config)}
>
  <Icon class="rte-editor-icon" />
</Control>
