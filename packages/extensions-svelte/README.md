# @editorcn/extensions-svelte

> **Work in progress.** A Svelte 5 port of [`@editorcn/extensions`](../extensions): AI, callout, code block, collaboration, embed, emoji, image placeholder, markdown, mention, mermaid, paste cleanup, table and toggle for Tiptap. The node views, toolbars and menus are Svelte components; the Tiptap extensions themselves are the same code as the React package, and the CSS is shared with it.

Like the React package, it is private and consumed from source (`exports` point at `src/`); users install the extensions as shadcn-svelte registry items (one per extension, `r/svelte/<name>.json`).

## Usage

```svelte
<script lang="ts">
  import { StarterKit } from "@tiptap/starter-kit";
  import { BlockEditor, createEditor } from "@editorcn/block-editor-svelte";
  import {
    Callout,
    CalloutToolbar,
    CodeBlock,
    Table,
    TableHoverOverlay,
  } from "@editorcn/extensions-svelte";
  import { ToolbarProvider } from "@editorcn/extensions-svelte/core";

  const editor = createEditor({
    extensions: [StarterKit.configure({ codeBlock: false }), CodeBlock, Callout, Table],
  });
</script>

<ToolbarProvider editor={editor.current}>
  <CalloutToolbar />
  <BlockEditor.Root editor={editor.current} />
  <TableHoverOverlay editor={editor.current} />
</ToolbarProvider>
```

Import each extension's CSS from the React package (`@editorcn/extensions/<name>/style.css`, plus `ui/theme.css` and `table/theme.css`).

### shadcn-svelte registry

```bash
npx shadcn-svelte@latest add https://raw.githubusercontent.com/deepflowteam/editorcn/main/apps/web/public/r/svelte/callout.json
```

The files install under your `components` alias (`extensions/callout/…`) and only use relative imports, so any alias setup works. Each item also adds its CSS (`style.css` next to the code) and its animations to your stylesheet. Presets: `r/svelte/presets/<compact|sharp|soft>/callout.json`.

## Collaboration

`Collaboration` runs on [Liveblocks](https://liveblocks.io), like the React extension, but on its framework-free packages (`@liveblocks/client`, `@liveblocks/yjs`) because `@liveblocks/react-tiptap` needs React. Both versions store the document the same way.

```svelte
<!-- page.svelte -->
<CollaborationRoom publicApiKey="pk_…" roomId="notes" user={{ name: "Ada" }}>
  <Editor />
</CollaborationRoom>
```

```svelte
<!-- editor.svelte -->
<script lang="ts">
  const collaboration = useCollaboration({ initialContent: "<p>Hello</p>", user: { name: "Ada" } });
  const editor = createEditor({
    extensions: [StarterKit.configure({ undoRedo: false }), collaboration],
  });
</script>

<CollaboratorAvatars />
<BlockEditor.Root editor={editor.current} />
```

- Turn off StarterKit's `undoRedo`: the extension brings its own, which undoes only your changes.
- `usePresence()` returns `others`, `self` and `status` as reactive getters, and `useCollaborationRoom()` the Liveblocks room, for storage and events of your own. They replace `@liveblocks/react`'s hooks. Call them, and `useCollaboration`, inside a `CollaborationRoom` while the component initializes.
- `useCollaboration` also takes a function (`() => options`) when the options are reactive.

## Building blocks

- `SvelteNodeViewRenderer(Component, options)` renders a Tiptap node with a Svelte component, the counterpart of `ReactNodeViewRenderer`. The component gets the node view props (`node`, `selected`, `updateAttributes`, `getPos`, …) and renders `NodeViewWrapper` and `NodeViewContent`. The DOM matches `@tiptap/react`'s, so the same CSS applies.
- Node views and suggestion popups get the editor's Svelte contexts, such as `ToolbarProvider`'s labels. The editor's `Content` component (from `editor-svelte` or `block-editor-svelte`) records them in a registry shared through a global symbol (`core/editor-contexts.ts`).
- `src/ui/` holds the shared popover, dropdown, tooltip, tabs and button components.

## Differences from the React API

- Toolbars and components take `class` instead of `className`.
- Icons (slash command items, `AiMenu`'s `icons`, …) are Svelte components.
- `Mention`'s `renderItem` is a snippet.
- `useEditorState(() => editor, selector)` and `useEditable(() => editor)` return `{ current }`.

## Development

```bash
pnpm --filter @editorcn/extensions-svelte playground   # all extensions in a block editor
pnpm --filter @editorcn/extensions-svelte typecheck
pnpm --filter @editorcn/extensions-svelte test
```

Keep preset slots (`ec-*`) in `.svelte` files; see the [editor-svelte README](../editor-svelte/README.md#development).
