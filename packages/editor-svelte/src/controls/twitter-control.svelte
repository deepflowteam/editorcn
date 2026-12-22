<script lang="ts">
  import { getRichTextEditorContext } from "../core/context";
  import { useEditorState } from "../core/editor.svelte";
  import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "../primitives/dialog";
  import Input from "../primitives/input.svelte";
  import Control from "./control.svelte";
  import { extractTweetId } from "./twitter-embed";

  let { class: className }: { class?: string } = $props();

  const context = getRichTextEditorContext();
  let open = $state(false);
  let url = $state("");
  let touched = $state(false);

  const active = useEditorState(
    () => context.editor,
    (editor) => editor?.isActive("twitter") ?? false
  );

  const tweetId = $derived(url ? extractTweetId(url) : null);
  const showError = $derived(touched && url.length > 0 && !tweetId);

  const resetState = () => {
    url = "";
    touched = false;
  };

  const setOpen = (next: boolean) => {
    open = next;
    if (!next) {
      resetState();
    }
  };

  const handleInsert = () => {
    touched = true;
    const { editor } = context;
    if (!(tweetId && editor)) {
      return false;
    }
    editor.chain().focus().setTwitterEmbed(tweetId).run();
    resetState();
    return true;
  };

  const oninput = () => {
    if (touched) {
      touched = false;
    }
  };

  const onkeydown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && url && handleInsert()) {
      setOpen(false);
    }
  };
</script>

<Dialog bind:open={() => open, setOpen}>
  <DialogTrigger>
    {#snippet child({ props })}
      <Control
        {...props}
        active={active.current}
        class={className}
        title={context.labels.twitterControlLabel}
        aria-label={context.labels.twitterControlLabel}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="rte-editor-icon"
        >
          <path
            d="M18.2 3.2h3.3l-7.2 8.2 8.5 11.2h-6.6l-5.2-6.8-6 6.8H2.7l7.7-8.8L2.3 3.2h6.8l4.7 6.2 5.4-6.2zm-1.2 17.3h1.8L7 4.8H5.1l11.9 15.7z"
          />
        </svg>
      </Control>
    {/snippet}
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>{context.labels.twitterControlLabel}</DialogTitle>
      <DialogDescription>{context.labels.twitterDialogDescription}</DialogDescription>
    </DialogHeader>
    <Input
      bind:value={url}
      {oninput}
      onblur={() => (touched = true)}
      placeholder={context.labels.twitterInputPlaceholder}
      aria-invalid={showError}
      {onkeydown}
    />
    {#if showError}
      <p class="rte-input-error" role="alert">
        {context.labels.twitterInvalidUrl}
      </p>
    {/if}
    <DialogFooter>
      <DialogClose>{context.labels.dialogCancelLabel}</DialogClose>
      <button
        type="button"
        disabled={!url}
        class="ec-rte-embed-submit"
        onclick={() => {
          if (handleInsert()) {
            setOpen(false);
          }
        }}
      >
        {context.labels.dialogInsertLabel}
      </button>
    </DialogFooter>
  </DialogContent>
</Dialog>
