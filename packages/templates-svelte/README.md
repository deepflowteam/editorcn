# @editorcn/templates-svelte

> **Work in progress.** Svelte 5 ports of the editorcn templates (`apps/web/src/components/templates/`): ready-made blocks built on [`@editorcn/editor-svelte`](../editor-svelte), [`@editorcn/block-editor-svelte`](../block-editor-svelte), [`@editorcn/extensions-svelte`](../extensions-svelte), [`@editorcn/static-renderer-svelte`](../static-renderer-svelte) and [shadcn-svelte](https://shadcn-svelte.com) components.

The package is private. Each template folder is meant to be published as a shadcn-svelte registry block, so the imports follow the registry's conventions (see [Imports](#imports)).

## Templates

| Folder                   | Export                 | Props and callbacks                                                                                                                                                      |
| ------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `rich-text-field`        | `RichTextField`        | `label`, `description`, `error`, `invalid`, `disabled`, `id`, `maxLength`, `placeholder`, `defaultValue`, `value` (bindable), `onChange`, `onBlur`, `class`              |
| `email-composer`         | `EmailComposer`        | `title`, `initialTo`, `initialSubject`, `initialContent`, `placeholder`, `onSend({ to, subject, content })`, `onDiscard`, `class`                                        |
| `note-page`              | `NotePage`             | `initialTitle`, `initialContent`, `placeholder`, `titlePlaceholder`, `onChange({ title, content })`, `class`                                                             |
| `full-block-editor`      | `FullBlockEditor`      | `content`, `placeholder`, `markdownFilename`, `searchUsers`, `onChange`, `class`                                                                                         |
| `simple-document-editor` | `SimpleDocumentEditor` | `initialTitle`, `initialContent`, `collaborators`, `path`, `onChange`, `onTitleChange`, `onShare`, `class`                                                               |
| `full-editor`            | `FullEditor`           | `content`, `placeholder`, `markdownFilename`, `searchUsers`, `variant`, `onChange`, `class`                                                                              |
| `comment-box`            | `CommentBox`           | `title`, `currentUser`, `users`, `initialComments`, `placeholder`, `onPost(content, parentId?)` (may return the saved id), `onReact(id, emoji)`, `onDelete(id)`, `class` |
| `collaborative-notes`    | `CollaborativeNotes`   | `roomId`, `publicApiKey` or `authEndpoint` (and other Liveblocks client options), `user`, `initialContent`, `placeholder`, `titlePlaceholder`, `onShare`, `class`        |

Each folder's `index.ts` exports the component and its types (`RichTextFieldProps`, `EmailComposerProps`/`EmailMessage`, `NotePageProps`/`Note`, `FullBlockEditorProps`, `DocumentCollaborator`/`SimpleDocumentEditorProps`, `FullEditorProps`, `CollaborativeNotesProps`, and `CommentAuthor`/`CommentBoxProps`/`CommentItem`/`CommentReaction`/`CommentReply`).

```svelte
<script lang="ts">
  import type { JSONContent } from "@tiptap/core";

  import { CommentBox } from "$lib/components/comment-box";
  import { RichTextField } from "$lib/components/rich-text-field";

  let description = $state<JSONContent>();
</script>

<RichTextField bind:value={description} label="Description" maxLength={280} />

<CommentBox
  currentUser={{ id: "you", name: "You" }}
  onPost={async (content, parentId) => {
    const saved = await api.comments.create({ content, parentId });
    return saved.id;
  }}
/>
```

Content is Tiptap JSON throughout, as in React. Use each template's exported extension lists (`FIELD_EXTENSIONS`, `EMAIL_EXTENSIONS`, `NOTE_EXTENSIONS`, `EXTENSIONS` in the `utils.ts` files) with `generateHTML()` or the static renderer.

## Differences from the React templates

- `class` instead of `className`. `RichTextField`'s `value` is `$bindable`; `onChange` still fires.
- Options are read when the editor is created, as with `useEditor`: changing `content`, `initialContent`, `placeholder`, `searchUsers` and so on afterwards has no effect. `RichTextField` recreates its editor when `maxLength` or `placeholder` changes, like the React dependency list.
- Small React components that live inside another file (`Counter`, `FormatMenu`, `EmojiPicker`, the toolbar menus, …) are snippets in that file. `UserAvatar` (`comment-box/composer.svelte`) and `Collaborators`/`MoreMenu` (`simple-document-editor/header.svelte`) are snippets exported from the module script: `userAvatar`, `collaborators`, `moreMenu`.
- `full-block-editor` and `full-editor` keep their props interfaces in the component's module script (React: in `index.tsx`), and `slash-items.tsx` is `slash-items.ts` since it has no markup.
- `RichTextEditor.Tooltip` has no Svelte counterpart yet, so the document editor's menus attach to the editor's shared tooltip directly (`getRichTextEditorContext().tooltip` with shadcn-svelte's `Tooltip.Trigger`).
- The emoji picker closes through `Popover.Close` rather than a controlled `open` state, and menu items use bits-ui's `onSelect`.
- The `Suspense` wrappers React needs for Next.js prerendering are gone: the editors are created on mount.

## Imports

The registry build rewrites these specifiers, so templates only use:

- `@editorcn/editor-svelte`, `@editorcn/block-editor-svelte` and their `/style.css`;
- `@editorcn/extensions-svelte/<extension>`, `@editorcn/extensions-svelte/<extension>/<file>.svelte` and `@editorcn/extensions-svelte/<extension>/style.css`;
- `@editorcn/static-renderer-svelte` and `@editorcn/static-renderer-svelte/style.css`;
- `$lib/components/ui/<name>/index.js` and `$lib/utils.js` (shadcn-svelte);
- relative imports inside the template's own folder.

`src/lib/` holds the official shadcn-svelte `avatar`, `button`, `dropdown-menu`, `kbd`, `popover` and `tooltip` components, unmodified apart from the `$lib/utils` alias. `src/lib/utils.ts` is shadcn-svelte's `clsx` + `tailwind-merge` `cn`. The extension and static renderer CSS files don't exist in the Svelte packages; `vite.config.ts` aliases them to the React packages' CSS, which they share.

## Development

```bash
pnpm --filter @editorcn/editor-svelte build         # the templates use editor-svelte's dist/
pnpm --filter @editorcn/block-editor-svelte build   # and block-editor-svelte's
pnpm --filter @editorcn/templates-svelte playground # every template, with the docs demo content
pnpm --filter @editorcn/templates-svelte typecheck
pnpm --filter @editorcn/templates-svelte test
```

The playground shows all templates, or one at a time with `#<template-name>` (for example `http://localhost:5173/#comment-box`). Callbacks are logged above the templates. To pick a port, pass Vite's flags without a `--` separator: `pnpm --filter @editorcn/templates-svelte playground --port 5184`.
