# @editorcn/editor-svelte

> **Work in progress.** A Svelte 5 port of [`@editorcn/editor`](../editor), the toolbar-style rich text editor built on [Tiptap](https://tiptap.dev/). It uses [bits-ui](https://bits-ui.com/) primitives (the ones [shadcn-svelte](https://shadcn-svelte.com/) is built on) and the same preset classes and CSS as the React package, so both look the same.

## Status

| Part                                                    | State                          |
| ------------------------------------------------------- | ------------------------------ |
| `Root`, `Toolbar`, `ControlsGroup`, `Content`, `Footer` | Ported                         |
| The 27 command controls (`Bold` … `Superscript`)        | Ported                         |
| `Link` control (popover, `Mod-K`)                       | Ported                         |
| `BubbleMenu` (text buttons, color and highlight picker) | Ported                         |
| Icons                                                   | Lucide only (`@lucide/svelte`) |
| `TwitterEmbed`, `YouTubeEmbed`, resizable node views    | Ported                         |
| `languageIcons` (code block languages)                  | Ported                         |
| shadcn-svelte registry items                            | Available (`r/svelte/`)        |

## Usage

```svelte
<script lang="ts">
  import { StarterKit } from "@tiptap/starter-kit";
  import { createEditor, Link, RichTextEditor } from "@editorcn/editor-svelte";
  import "@editorcn/editor-svelte/style.css";

  const editor = createEditor({
    extensions: [StarterKit.configure({ link: false }), Link],
    content: "<p>Start typing…</p>",
  });
</script>

<RichTextEditor.Root editor={editor.current}>
  <RichTextEditor.Toolbar sticky>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Bold />
      <RichTextEditor.Italic />
      <RichTextEditor.Link />
    </RichTextEditor.ControlsGroup>
    <RichTextEditor.ControlsGroup>
      <RichTextEditor.Undo />
      <RichTextEditor.Redo />
    </RichTextEditor.ControlsGroup>
  </RichTextEditor.Toolbar>
  <RichTextEditor.Content />
  <RichTextEditor.BubbleMenu editor={editor.current} />
</RichTextEditor.Root>
```

In the CSS file that imports `tailwindcss`, import the theme and add the package to Tailwind's sources (the path is relative to that file):

```css
@import "@editorcn/editor-svelte/theme.css";
@source "../node_modules/@editorcn/editor-svelte/dist";
```

### shadcn-svelte registry

```bash
npx shadcn-svelte@latest add https://raw.githubusercontent.com/deepflowteam/editorcn/main/apps/web/public/r/svelte/editor.json
```

The files install under your `components` alias (`editor/…`) and only use relative imports, so any alias setup works. Each item also adds its CSS (`style.css` next to the code) and its animations to your stylesheet. Presets: `r/svelte/presets/<compact|sharp|soft>/editor.json`.

### Differences from the React API

- Parts are used as `RichTextEditor.Root` (React: `<RichTextEditor>`), following shadcn-svelte's naming.
- `createEditor(options)` replaces `useEditor` from `@tiptap/react`. It creates the editor when the component mounts and destroys it with the component; read it with `editor.current`. `RichTextEditor.Content` mounts the editor's view.
- `class` instead of `className`, and `wordCountClass` instead of `wordCountClassName` on `Footer`.
- Icons are Svelte components: `icons={{ boldControlIcon: MyBoldIcon }}`. Each receives `class="rte-editor-icon"`.
- `useEditorState(() => editor, (editor) => value)` returns `{ current }`, kept up to date on every transaction.
- The embed node views use a trimmed copy of `SvelteNodeViewRenderer` (`core/node-view.svelte.ts`), so this package does not depend on `@editorcn/extensions-svelte`.
- A tweet that fails to load shows its error and Retry button. React retries on its own in a loop, because `failed` is one of its effect's dependencies.

## Development

```bash
pnpm --filter @editorcn/editor-svelte playground   # dev playground on Vite
pnpm --filter @editorcn/editor-svelte typecheck    # svelte-check
pnpm --filter @editorcn/editor-svelte test         # vitest
pnpm --filter @editorcn/editor-svelte build        # svelte-package into dist/
```

Preset slots (`ec-*` classes) are replaced with the default preset's Tailwind classes by a Svelte preprocessor (`scripts/preset-svelte.ts`), in the form bits-ui needs (`data-[state=open]:` rather than `data-open:`). Keep slots in `.svelte` files: `.ts` files are not preprocessed.
