<script lang="ts">
  import { Color } from "@tiptap/extension-color";
  import { Highlight } from "@tiptap/extension-highlight";
  import { Link } from "@tiptap/extension-link";
  import { TaskItem, TaskList } from "@tiptap/extension-list";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { TextAlign } from "@tiptap/extension-text-align";
  import { TextStyle } from "@tiptap/extension-text-style";
  import { StarterKit } from "@tiptap/starter-kit";

  import {
    BlockEditor,
    createEditor,
    getSlashCommandSuggestion,
    SlashCommand,
  } from "../src/index";

  let dark = $state(false);

  $effect(() => {
    document.documentElement.classList.toggle("dark", dark);
  });

  const editor = createEditor({
    content: `
      <h1>Block editor on Svelte</h1>
      <p>Type <code>/</code> for commands, hover a block for the drag handle, or select text for the bubble menu.</p>
      <ul data-type="taskList">
        <li data-type="taskItem" data-checked="true"><p>Slash command menu</p></li>
        <li data-type="taskItem" data-checked="false"><p>Drag handle</p></li>
      </ul>
      <blockquote><p>Same Tiptap core, same preset classes.</p></blockquote>
    `,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: false }),
      Placeholder.configure({ placeholder: "Type / for commands..." }),
      Link.configure({ openOnClick: false }),
      TextStyle,
      Color.configure({ types: ["textStyle"] }),
      Highlight.configure({ multicolor: true }),
      TaskList,
      TaskItem.configure({ nested: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      SlashCommand.configure({ suggestion: getSlashCommandSuggestion() }),
    ],
  });
</script>

<main class="mx-auto flex max-w-3xl flex-col gap-4 p-8">
  <header class="flex items-center gap-3 text-sm">
    <h1 class="mr-auto text-lg font-semibold">editorcn · Svelte block editor</h1>
    <label class="flex items-center gap-1">
      <input type="checkbox" bind:checked={dark} /> Dark
    </label>
  </header>

  <BlockEditor.Root editor={editor.current} class="px-2" />
</main>
