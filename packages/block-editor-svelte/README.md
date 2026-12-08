# @editorcn/block-editor-svelte

> **Work in progress.** A Svelte 5 port of [`@editorcn/block-editor`](../block-editor), the Notion-style block editor built on [Tiptap](https://tiptap.dev/). It uses the same preset classes and CSS as the React package, so both look the same.

## Status

| Part                                                                  | State                          |
| --------------------------------------------------------------------- | ------------------------------ |
| `Root`, `Content`                                                     | Ported                         |
| Drag handle with "Add block"                                          | Ported                         |
| Slash command (`SlashCommand`, `getSlashCommandSuggestion`, the menu) | Ported                         |
| Bubble menu (block type, text, color, link, alignment)                | Ported                         |
| Bottom bar (touch devices)                                            | Ported                         |
| Icons                                                                 | Lucide only (`@lucide/svelte`) |
| `languageIcons` (`DEFAULT_LANGUAGE_ICONS`)                            | Ported                         |
| Extensions (callout, code block, table, …)                            | Not yet (phase 4)              |
| shadcn-svelte registry items                                          | Available (`r/svelte/`)        |

## Usage

```svelte
<script lang="ts">
  import { TaskItem, TaskList } from "@tiptap/extension-list";
  import { Placeholder } from "@tiptap/extension-placeholder";
  import { StarterKit } from "@tiptap/starter-kit";
  import {
    BlockEditor,
    createEditor,
    getSlashCommandSuggestion,
    SlashCommand,
  } from "@editorcn/block-editor-svelte";
  import "@editorcn/block-editor-svelte/style.css";

  const editor = createEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Type / for commands..." }),
      TaskList,
      TaskItem.configure({ nested: true }),
      SlashCommand.configure({ suggestion: getSlashCommandSuggestion() }),
    ],
  });
</script>

<BlockEditor.Root editor={editor.current} />
```

In the CSS file that imports `tailwindcss`, import the theme and add the package to Tailwind's sources:

```css
@import "@editorcn/block-editor-svelte/theme.css";
@source "../node_modules/@editorcn/block-editor-svelte/dist";
```

### shadcn-svelte registry

```bash
npx shadcn-svelte@latest add https://raw.githubusercontent.com/deepflowteam/editorcn/main/apps/web/public/r/svelte/block-editor.json
```

The files install under your `components` alias (`block-editor/…`) and only use relative imports, so any alias setup works. Each item also adds its CSS (`style.css` next to the code) and its animations to your stylesheet. Presets: `r/svelte/presets/<compact|sharp|soft>/block-editor.json`.

### Differences from the React API

- `<BlockEditor.Root>` (React: `<BlockEditor>`), `class` instead of `className`.
- `createEditor(options)` replaces `useEditor`; pass `editor.current`.
- Icons are Svelte components (`icons={{ dragHandleIcon: MyGrip }}`), and a slash item's `icon` is a component too.
- `SuggestionList` takes the Tiptap suggestion props as one `suggestion` prop and exports `onKeyDown`, in place of React's ref handle.

## Development

```bash
pnpm --filter @editorcn/block-editor-svelte playground
pnpm --filter @editorcn/block-editor-svelte typecheck
pnpm --filter @editorcn/block-editor-svelte test
pnpm --filter @editorcn/block-editor-svelte build
```

Keep preset slots (`ec-*`) in `.svelte` files; see the [editor-svelte README](../editor-svelte/README.md#development).
