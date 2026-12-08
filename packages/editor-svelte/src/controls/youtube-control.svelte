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

  let { class: className }: { class?: string } = $props();

  const context = getRichTextEditorContext();
  let open = $state(false);
  let url = $state("");

  const active = useEditorState(
    () => context.editor,
    (editor) => editor?.isActive("youtube") ?? false
  );

  const handleInsert = () => {
    const { editor } = context;
    if (url && editor) {
      editor.chain().focus().setYouTubeEmbed(url).run();
      url = "";
    }
  };

  const onkeydown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && url) {
      handleInsert();
      open = false;
    }
  };
</script>

<Dialog bind:open>
  <DialogTrigger>
    {#snippet child({ props })}
      <Control
        {...props}
        active={active.current}
        class={className}
        title="Embed YouTube video"
        aria-label="Embed YouTube video"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="rte-editor-icon"
        >
          <path
            d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6a3 3 0 0 0-2.1 2.1C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8z"
          />
          <path d="M9.5 15.5V8.5l6.2 3.5z" />
        </svg>
      </Control>
    {/snippet}
  </DialogTrigger>
  <DialogContent showCloseButton={false}>
    <DialogHeader>
      <DialogTitle>Embed YouTube video</DialogTitle>
      <DialogDescription>Paste a YouTube video URL or ID.</DialogDescription>
    </DialogHeader>
    <Input bind:value={url} placeholder="https://youtube.com/watch?v=..." {onkeydown} />
    <DialogFooter>
      <DialogClose>Cancel</DialogClose>
      <!-- Close explicitly: inserting clears `url`, which disables this button
        before bits-ui's own click handler would close the dialog. -->
      <DialogClose
        disabled={!url}
        class="ec-rte-embed-submit"
        onclick={() => {
          handleInsert();
          open = false;
        }}
      >
        Insert
      </DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
