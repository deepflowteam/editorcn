<script lang="ts">
  import { RichTextEditor } from "@editorcn/editor-svelte";
  import { Editor } from "@tiptap/core";
  import type { JSONContent } from "@tiptap/core";
  import { CharacterCount } from "@tiptap/extension-character-count";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { EditorState } from "@tiptap/pm/state";
  import { untrack } from "svelte";

  import { cn } from "$lib/utils.js";

  import Toolbar from "./toolbar.svelte";
  import type { RichTextFieldProps } from "./types";
  import { FIELD_EXTENSIONS, isSameContent } from "./utils";

  import "@editorcn/editor-svelte/style.css";

  let {
    class: className,
    defaultValue,
    description,
    disabled = false,
    error,
    id,
    invalid,
    label,
    maxLength,
    onBlur,
    onChange,
    placeholder,
    value = $bindable(),
  }: RichTextFieldProps = $props();

  // CharacterCount would reject outside content over the limit, so swap the state.
  const replaceContent = (instance: Editor, content: JSONContent) => {
    instance.view.updateState(
      EditorState.create({
        doc: instance.schema.nodeFromJSON(content),
        plugins: instance.state.plugins,
      })
    );
  };

  const fallbackId = $props.id();
  const fieldId = $derived(id ?? fallbackId);
  const isInvalid = $derived(Boolean(invalid || error));
  let count = $state(0);
  // The latest content, kept across editors when the limit or placeholder change.
  // svelte-ignore state_referenced_locally
  let latest: JSONContent | undefined = value ?? defaultValue;

  const describedBy = $derived(
    [
      description && `${fieldId}-description`,
      error && `${fieldId}-error`,
      maxLength && `${fieldId}-count`,
    ]
      .filter(Boolean)
      .join(" ")
  );

  let editor = $state.raw<Editor | null>(null);

  // Deriveds only notify when the value changes, so other prop updates don't
  // recreate the editor.
  const limit = $derived(maxLength);
  const text = $derived(placeholder);

  // Like `useEditor(options, [maxLength, placeholder])`: a new editor whenever
  // the limit or the placeholder changes. `RichTextEditor.Content` mounts it.
  $effect(() => {
    const options = { limit, text };
    const instance = untrack(
      () =>
        new Editor({
          content: latest ?? "",
          editable: !disabled,
          element: null,
          extensions: [
            ...FIELD_EXTENSIONS,
            CharacterCount.configure({
              autoTrim: false,
              limit: options.limit,
            }),
            Placeholder.configure({ placeholder: options.text }),
          ],
          onBlur: () => onBlur?.(),
          onCreate: ({ editor: e }) => {
            if (latest && !isSameContent(latest, e.getJSON())) {
              replaceContent(e, latest);
            }
            count = e.storage.characterCount.characters();
          },
          onUpdate: ({ editor: e }) => {
            const json = structuredClone(e.getJSON());
            latest = json;
            count = e.storage.characterCount.characters();
            value = json;
            onChange?.(json);
          },
        })
    );
    editor = instance;
    count = untrack(() => instance.storage.characterCount.characters());
    return () => {
      editor = null;
      instance.destroy();
    };
  });

  $effect(() => {
    const instance = editor;
    if (!instance) {
      return;
    }
    const attributes = {
      ...(describedBy && { "aria-describedby": describedBy }),
      "aria-invalid": String(isInvalid),
      "aria-labelledby": `${fieldId}-label`,
      "aria-multiline": "true",
      id: fieldId,
      role: "textbox",
    };
    untrack(() => instance.setOptions({ editorProps: { attributes } }));
  });

  $effect(() => {
    const instance = editor;
    const next = value;
    if (!instance || next === undefined) {
      return;
    }
    untrack(() => {
      latest = next;
      if (!isSameContent(next, instance.getJSON())) {
        replaceContent(instance, next);
        count = instance.storage.characterCount.characters();
      }
    });
  });
</script>

{#snippet counter(current: number, counterId: string, max: number)}
  <p
    class={cn(
      "text-muted-foreground ml-auto shrink-0 text-xs tabular-nums",
      current === max && "text-foreground font-medium",
      current > max && "text-destructive font-medium"
    )}
    id={counterId}
  >
    {current} / {max}
  </p>
{/snippet}

<div
  class={cn("flex w-full flex-col gap-2", className)}
  data-disabled={disabled}
  data-invalid={isInvalid}
>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <label
    class={cn(
      "w-fit text-sm leading-none font-medium select-none",
      disabled && "opacity-50"
    )}
    for={fieldId}
    id={`${fieldId}-label`}
    onclick={() => editor?.commands.focus()}
  >
    {label}
  </label>
  <div
    class={cn(
      "border-input dark:bg-input/30 overflow-hidden rounded-md border bg-transparent shadow-xs transition-[color,box-shadow]",
      "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
      isInvalid &&
        "border-destructive ring-destructive/20 dark:ring-destructive/40",
      disabled && "cursor-not-allowed opacity-50"
    )}
  >
    <RichTextEditor.Root
      class="flex flex-col rounded-none! border-0! bg-transparent!"
      editable={!disabled}
      {editor}
      variant="compact"
    >
      <Toolbar {disabled} />
      <div class="max-h-60 min-h-0 overflow-y-auto">
        <RichTextEditor.Content
          class="[&_.ProseMirror]:min-h-24! [&_.ProseMirror]:px-3! [&_.ProseMirror]:py-2! [&_.ProseMirror]:text-base md:[&_.ProseMirror]:text-sm"
        />
      </div>
    </RichTextEditor.Root>
  </div>
  {#if description || error || maxLength}
    <div class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 flex-col gap-1">
        {#if description}
          <p class="text-muted-foreground text-sm" id={`${fieldId}-description`}>
            {description}
          </p>
        {/if}
        {#if error}
          <p class="text-destructive text-sm" id={`${fieldId}-error`} role="alert">
            {error}
          </p>
        {/if}
      </div>
      {#if maxLength}
        {@render counter(count, `${fieldId}-count`, maxLength)}
      {/if}
    </div>
  {/if}
</div>
