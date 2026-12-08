<script lang="ts">
  import { CharacterCount } from "@tiptap/extension-character-count";
  import { Color } from "@tiptap/extension-color";
  import { Highlight } from "@tiptap/extension-highlight";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { Subscript } from "@tiptap/extension-subscript";
  import { Superscript } from "@tiptap/extension-superscript";
  import { TextAlign } from "@tiptap/extension-text-align";
  import { TextStyle } from "@tiptap/extension-text-style";
  import { StarterKit } from "@tiptap/starter-kit";

  import {
    createEditor,
    Link,
    RichTextEditor,
    TwitterEmbed,
    YouTubeEmbed,
  } from "../src/index";

  let dark = $state(false);
  let editable = $state(true);
  let variant = $state<"default" | "subtle" | "compact">("default");

  $effect(() => {
    document.documentElement.classList.toggle("dark", dark);
  });

  const editor = createEditor({
    content: `
      <h2>Hello from Svelte 👋</h2>
      <p>This is <strong>editorcn</strong> running on <em>Svelte 5</em> and <u>bits-ui</u>. Select some text to see the bubble menu.</p>
      <ul><li>Toolbar controls</li><li>Link popover (Mod-K)</li><li>Word count footer</li></ul>
      <blockquote>Same Tiptap core, same preset classes.</blockquote>
      <p>Embeds: click one to align, resize or edit it.</p>
      <div data-type="youtube" data-src="https://www.youtube.com/watch?v=dQw4w9WgXcQ"></div>
    `,
    extensions: [
      StarterKit.configure({ link: false }),
      Link,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      Subscript,
      Superscript,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      CharacterCount,
      Placeholder.configure({ placeholder: "Start typing…" }),
      YouTubeEmbed,
      TwitterEmbed,
    ],
  });
</script>

<main class="mx-auto flex max-w-3xl flex-col gap-4 p-8">
  <header class="flex flex-wrap items-center gap-3 text-sm">
    <h1 class="mr-auto text-lg font-semibold">editorcn · Svelte</h1>
    <label class="flex items-center gap-1">
      <input type="checkbox" bind:checked={dark} /> Dark
    </label>
    <label class="flex items-center gap-1">
      <input type="checkbox" bind:checked={editable} /> Editable
    </label>
    <select class="rounded border px-2 py-1" bind:value={variant}>
      <option value="default">default</option>
      <option value="subtle">subtle</option>
      <option value="compact">compact</option>
    </select>
  </header>

  <RichTextEditor.Root editor={editor.current} {editable} {variant}>
    <RichTextEditor.Toolbar sticky>
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.Bold />
        <RichTextEditor.Italic />
        <RichTextEditor.Underline />
        <RichTextEditor.Strikethrough />
        <RichTextEditor.Code />
        <RichTextEditor.ClearFormatting />
      </RichTextEditor.ControlsGroup>
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.H1 />
        <RichTextEditor.H2 />
        <RichTextEditor.H3 />
      </RichTextEditor.ControlsGroup>
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.BulletList />
        <RichTextEditor.OrderedList />
        <RichTextEditor.Blockquote />
        <RichTextEditor.CodeBlock />
        <RichTextEditor.Hr />
      </RichTextEditor.ControlsGroup>
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.Link />
        <RichTextEditor.Unlink />
        <RichTextEditor.Highlight />
        <RichTextEditor.Subscript />
        <RichTextEditor.Superscript />
      </RichTextEditor.ControlsGroup>
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.AlignLeft />
        <RichTextEditor.AlignCenter />
        <RichTextEditor.AlignRight />
        <RichTextEditor.AlignJustify />
      </RichTextEditor.ControlsGroup>
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.YouTubeEmbed />
        <RichTextEditor.TwitterEmbed />
      </RichTextEditor.ControlsGroup>
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.Undo />
        <RichTextEditor.Redo />
      </RichTextEditor.ControlsGroup>
    </RichTextEditor.Toolbar>
    <RichTextEditor.Content />
    <RichTextEditor.BubbleMenu editor={editor.current} />
    <RichTextEditor.Footer showWordCount />
  </RichTextEditor.Root>
</main>
