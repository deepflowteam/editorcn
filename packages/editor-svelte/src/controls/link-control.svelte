<script lang="ts">
  import { Popover, Tooltip } from "bits-ui";

  import { getRichTextEditorContext } from "../core/context";
  import { useEditorState } from "../core/editor.svelte";
  import Button from "../primitives/button.svelte";
  import Input from "../primitives/input.svelte";
  import PopoverContent from "../primitives/popover-content.svelte";
  import Toggle from "../primitives/toggle.svelte";
  import { mergeProps } from "../ui/merge-props";

  const context = getRichTextEditorContext();

  let url = $state("");
  let open = $state(false);

  const active = useEditorState(
    () => context.editor,
    (editor) => editor?.isActive("link") ?? false
  );

  const Icon = $derived(context.icons.linkControlIcon);

  const setOpen = (isOpen: boolean) => {
    url = isOpen ? (context.editor?.getAttributes("link").href ?? "") : "";
    open = isOpen;
  };

  const save = () => {
    const { editor } = context;
    if (!editor || editor.isDestroyed || !editor.isEditable) {
      open = false;
      return;
    }
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
    open = false;
    url = "";
  };

  const onkeydown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      save();
    }
  };

  // Other parts of the editor open this popover with an `edit-link` event.
  $effect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("edit-link", handler);
    return () => window.removeEventListener("edit-link", handler);
  });
</script>

<Popover.Root bind:open={() => open, setOpen}>
  <Tooltip.Trigger tether={context.tooltip} payload={context.labels.linkControlLabel}>
    {#snippet child({ props: tooltipProps })}
      <Popover.Trigger>
        {#snippet child({ props: popoverProps })}
          <Toggle
            {...mergeProps(tooltipProps, popoverProps, {
              onmousedown: (event: MouseEvent) => event.preventDefault(),
            })}
            bind:pressed={() => active.current, () => {}}
            size="sm"
            aria-label={context.labels.linkControlLabel}
            class="ec-rte-link-trigger"
          >
            <Icon class="rte-editor-icon" />
          </Toggle>
        {/snippet}
      </Popover.Trigger>
    {/snippet}
  </Tooltip.Trigger>
  <PopoverContent class="ec-rte-link-popover">
    <div class="rte-link-editor flex items-center ec-rte-link-editor">
      <Input
        type="url"
        placeholder={context.labels.linkEditorInputPlaceholder}
        aria-label={context.labels.linkEditorInputLabel}
        bind:value={url}
        {onkeydown}
        class="rte-link-editor-input ec-rte-link-editor-input flex-1"
      />
      <Button
        size="sm"
        variant="default"
        onclick={save}
        class="rte-link-editor-save ec-rte-link-editor-save"
      >
        {context.labels.linkEditorSave}
      </Button>
    </div>
  </PopoverContent>
</Popover.Root>
