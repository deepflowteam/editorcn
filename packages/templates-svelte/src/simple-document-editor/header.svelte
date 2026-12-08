<!--
  @component
  The header's collaborator avatars and "More options" menu, exported as
  snippets: `{@render collaborators(people)}` and `{@render moreMenu(editor, title)}`.
-->
<script lang="ts" module>
  import {
    copyMarkdown,
    downloadMarkdown,
    importMarkdownFile,
  } from "@editorcn/extensions-svelte/markdown";
  import Copy from "@lucide/svelte/icons/copy";
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import FileDown from "@lucide/svelte/icons/file-down";
  import FileUp from "@lucide/svelte/icons/file-up";
  import Printer from "@lucide/svelte/icons/printer";
  import type { Editor } from "@tiptap/core";

  import * as Avatar from "$lib/components/ui/avatar/index.js";
  import { buttonVariants } from "$lib/components/ui/button/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import * as Tooltip from "$lib/components/ui/tooltip/index.js";
  import { cn } from "$lib/utils.js";

  import type { DocumentCollaborator } from "./types";
  import { initials } from "./utils";

  const ITEM = "rounded-md py-1 text-[13px] [&_svg]:size-3.5!";

  const toFilename = (title: string) =>
    `${
      title.replaceAll(/[^\p{L}\p{N}_-]+/gu, "-").replaceAll(/^-+|-+$/g, "") ||
      "untitled"
    }.md`;

  // Snippets declared in the markup below.
  // oxlint-disable-next-line no-use-before-define
  export { collaborators, moreMenu };
</script>

{#snippet collaborators(people: DocumentCollaborator[])}
  <Tooltip.Provider>
    <div class="flex -space-x-1.5">
      {#each people as person (person.name)}
        <Tooltip.Root>
          <Tooltip.Trigger class="rounded-full" type="button">
            <Avatar.Root class="ring-background size-6 ring-2">
              {#if person.src}
                <Avatar.Image alt={person.name} src={person.src} />
              {/if}
              <Avatar.Fallback class="text-[0.6rem] font-medium">
                {initials(person.name)}
              </Avatar.Fallback>
            </Avatar.Root>
          </Tooltip.Trigger>
          <Tooltip.Content>{person.name}</Tooltip.Content>
        </Tooltip.Root>
      {/each}
    </div>
  </Tooltip.Provider>
{/snippet}

{#snippet moreMenu(editor: Editor | null, title: string)}
  <DropdownMenu.Root>
    <DropdownMenu.Trigger
      aria-label="More options"
      class={cn(
        buttonVariants({
          class: "text-muted-foreground size-7",
          size: "icon-sm",
          variant: "ghost",
        })
      )}
    >
      <Ellipsis />
    </DropdownMenu.Trigger>
    <DropdownMenu.Content align="end" class="min-w-44 p-1">
      <DropdownMenu.Item
        class={ITEM}
        disabled={!editor}
        onSelect={() => editor && importMarkdownFile(editor)}
      >
        <FileUp />
        Import Markdown
      </DropdownMenu.Item>
      <DropdownMenu.Item
        class={ITEM}
        disabled={!editor}
        onSelect={() => editor && downloadMarkdown(editor, toFilename(title))}
      >
        <FileDown />
        Export Markdown
      </DropdownMenu.Item>
      <DropdownMenu.Item
        class={ITEM}
        disabled={!editor}
        onSelect={() => editor && copyMarkdown(editor)}
      >
        <Copy />
        Copy as Markdown
      </DropdownMenu.Item>
      <DropdownMenu.Separator />
      <DropdownMenu.Item
        class={ITEM}
        disabled={!editor}
        onSelect={() =>
          editor && navigator.clipboard.writeText(editor.getHTML())}
      >
        <Copy />
        Copy as HTML
      </DropdownMenu.Item>
      <DropdownMenu.Item class={ITEM} onSelect={() => window.print()}>
        <Printer />
        Print
      </DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}
