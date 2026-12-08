# @editorcn/static-renderer-svelte

A Svelte 5 port of [`@editorcn/static-renderer`](../static-renderer): read-only rendering of the HTML or JSON that the editor and block editor produce. The sanitizer and the code highlighter are the same code as the React package, and the CSS is shared with it.

Like the React package, it is private and consumed from source (`exports` point at `src/`); users install it as a shadcn-svelte registry item (`r/svelte/static-renderer.json`).

## Usage

```svelte
<script lang="ts">
  import { StarterKit } from "@tiptap/starter-kit";
  import { StaticRenderer } from "@editorcn/static-renderer-svelte";

  let { comment } = $props();
</script>

<StaticRenderer
  class="text-foreground/90 text-sm"
  content={comment.content}
  extensions={[StarterKit]}
/>
```

Import the CSS from the React package (`@editorcn/static-renderer/style.css`, or `src/style.css` in this repository). The registry item ships it next to the component.

### shadcn-svelte registry

```bash
npx shadcn-svelte@latest add https://raw.githubusercontent.com/deepflowteam/editorcn/main/apps/web/public/r/svelte/static-renderer.json
```

## API

`StaticRenderer` takes the React props under the same names:

| Prop                  | Description                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `content`             | HTML from `editor.getHTML()`, a ProseMirror JSON document, or a ProseMirror `Node`                               |
| `extensions`          | Tiptap extensions used to render JSON; every node and mark in the document must be registered (deduped by name)  |
| `staticEditorOptions` | Editor-level options for JSON rendering, such as `{ textDirection: "rtl" }`                                      |
| `options`             | `renderToHTMLString` options: `nodeMapping`, `markMapping`, `unhandledNode`, `unhandledMark`                     |
| `sanitize`            | `true` (default, built-in allowlist), a `(html) => string` function, or `false` for trusted HTML                 |
| `preset`              | `"block"` (default) or `"document"` for `RichTextEditor` output; set as `data-preset`                            |
| `highlighter`         | A Shiki highlighter with `github-light` and `github-dark` loaded; code blocks in loaded languages get the colors |
| `as`                  | Root element, defaults to `"div"`                                                                                |
| `class`               | Classes merged with `rte-static-renderer editorcn-content` (any Svelte class value)                              |

Other attributes (`id`, `aria-*`, `data-*`, event handlers) go to the root element. The package also exports `sanitizeHtml` and the `StaticRendererProps`, `StaticRendererPreset` and `CodeHighlighter` types.

## Differences from the React API

- **JSON goes through HTML.** React renders JSON with `renderToReactElement`. Here it is rendered to a string with `renderToHTMLString` (`@tiptap/static-renderer/pm/html-string`), then sanitized and highlighted like an HTML string, and output with `{@html}`.
- **`sanitize` applies to JSON too.** In React it only affects HTML strings, since React escapes JSON output. Here the HTML rendered from JSON goes through the sanitizer as well (default `true`), so markup from custom mappings that the allowlist does not cover (classes other than `rte-task-list`, unknown tags or attributes) is dropped. Pass `sanitize={false}` or your own function when the mappings are trusted.
- **Mappings return HTML strings.** `options.nodeMapping` / `markMapping` entries return strings instead of React elements. Render children with `serializeChildrenToHTMLString` from `@tiptap/static-renderer/pm/html-string`:

  ```ts
  import { serializeChildrenToHTMLString } from "@tiptap/static-renderer/pm/html-string";

  const options = {
    nodeMapping: {
      paragraph: ({ children }) =>
        `<p class="lead">${serializeChildrenToHTMLString(children)}</p>`,
    },
  };
  ```

  As in React, a `codeBlock` mapping turns off highlighting for JSON content.

- **Highlighting runs on the HTML.** React highlights JSON code blocks with a node mapping; here `highlightCodeBlocksInHtml` colors the rendered `<pre><code>` blocks, so `highlight.ts` drops the React-only `renderHighlightedCode`.
- `class` instead of `className`; `children` is not accepted.
- Svelte puts an empty comment (`<!---->`) before the `{@html}` content in the client DOM. It is not an element, so `:first-child` / `:last-child` styles are unaffected.

## Development

```bash
pnpm --filter @editorcn/static-renderer-svelte playground   # JSON and HTML panes, presets, dark mode, sanitize toggle
pnpm --filter @editorcn/static-renderer-svelte typecheck
pnpm --filter @editorcn/static-renderer-svelte test
```

Pass Vite flags without `--`: `pnpm --filter @editorcn/static-renderer-svelte playground --port 5183`. The playground borrows Shiki from `extensions-svelte`'s `node_modules`, since this package does not depend on it.

The component has no preset slots (`ec-*`); if any are added, keep them in `.svelte` files (see the [editor-svelte README](../editor-svelte/README.md#development)).
