<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  interface LinkableChain {
    extendMarkRange(type: string): LinkableChain;
    run(): boolean;
    setLink(options: { href: string }): LinkableChain;
    unsetLink(): LinkableChain;
  }
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import type { Attachment } from "svelte/attachments";

  import { useEditorState } from "../core/editor.svelte";
  import { DEFAULT_ICONS } from "../icons/icons";
  import { Button, Dropdown, DropdownIcon, DropdownItem, Overlay } from "../ui";

  let { editor }: { editor: Editor } = $props();

  let open = $state(false);
  let input = $state<HTMLInputElement | null>(null);

  const linkState = useEditorState(
    () => editor,
    (ed) => ({
      isLink: ed?.isActive("link") ?? false,
      linkUrl: (ed?.getAttributes("link").href as string | undefined) || "",
    })
  );
  const isLink = $derived(linkState.current.isLink);
  const linkUrl = $derived(linkState.current.linkUrl);

  // Like React's `defaultValue` + `autoFocus`: seed the field once when the
  // form opens, then leave it to the user.
  const initInput: Attachment<HTMLInputElement> = (node) => {
    node.value = untrack(() => linkUrl);
    node.focus();
  };

  const handleSubmit = (evt: SubmitEvent) => {
    evt.preventDefault();
    let url = input?.value?.trim();
    if (!url) {
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }
    (editor.chain().focus() as unknown as LinkableChain)
      .extendMarkRange("link")
      .setLink({ href: url })
      .run();
    open = false;
  };

  const handleUnlink = () => {
    (editor.chain().focus() as unknown as LinkableChain).unsetLink().run();
    open = false;
  };

  const LinkIcon = DEFAULT_ICONS.linkIcon;
  const UnlinkIcon = DEFAULT_ICONS.unlinkIcon;
  const CheckIcon = DEFAULT_ICONS.checkIcon;
</script>

<div style="position: relative;">
  <Button
    active={isLink}
    onmousedown={(e) => e.preventDefault()}
    onclick={() => (open = !open)}
    title="Link"
  >
    <LinkIcon />
  </Button>
  {#if open}
    <Overlay
      onclick={() => (open = false)}
      onkeydown={(e) => {
        if (e.key === "Escape") {
          open = false;
        }
      }}
    />
    <Dropdown style="left: auto; min-width: 220px; right: 0px;">
      <form
        class="block-editor-link-form flex flex-col gap-2 p-1"
        onsubmit={handleSubmit}
      >
        <input
          bind:this={input}
          type="text"
          class="block-editor-link-input h-8 w-full rounded-sm border border-border bg-transparent px-2 text-[0.8125rem] [font-family:inherit] text-popover-foreground [transition:border-color_150ms_ease-out,box-shadow_150ms_ease-out] placeholder:text-muted-foreground focus:border-ring focus:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_20%,transparent)] outline-none"
          placeholder="Paste a link..."
          {@attach initInput}
        />
        <div class="block-editor-link-actions flex gap-1">
          {#if isLink}
            <DropdownItem
              danger
              onmousedown={(e) => e.preventDefault()}
              onclick={handleUnlink}
              style="justify-content: center;"
            >
              <DropdownIcon><UnlinkIcon /></DropdownIcon>
              <span>Remove</span>
            </DropdownItem>
          {/if}
          <DropdownItem
            onmousedown={(e) => e.preventDefault()}
            type="submit"
            style="justify-content: center;"
          >
            <DropdownIcon><CheckIcon /></DropdownIcon>
            <span>{isLink ? "Update" : "Add"}</span>
          </DropdownItem>
        </div>
      </form>
    </Dropdown>
  {/if}
</div>
