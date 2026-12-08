<script module lang="ts">
  import type { Extensions, JSONContent } from "@tiptap/core";
  import type { Node } from "@tiptap/pm/model";
  import type {
    renderToHTMLString as RenderToHTMLString,
    StaticEditorOptions,
  } from "@tiptap/static-renderer/pm/html-string";
  import type { HTMLAttributes } from "svelte/elements";

  import type { CodeHighlighter } from "./highlight";
  import { sanitizeHtml } from "./sanitize";

  export type StaticRendererPreset =
    | "document"
    | "block"
    | (string & Record<never, never>);

  // renderToHTMLString options: string-returning nodeMapping/markMapping.
  type HTMLStringRendererOptions = NonNullable<
    Parameters<typeof RenderToHTMLString>[0]["options"]
  >;

  export type StaticRendererProps = Omit<
    HTMLAttributes<HTMLElement>,
    "content" | "children"
  > & {
    // HTML from editor.getHTML() rendered read-only, or a ProseMirror JSON document.
    content: string | JSONContent | Node;
    // Root element, defaults to "div".
    as?: string;
    // Tiptap extensions used to render JSON content; every node/mark in the document must be registered.
    extensions?: Extensions;
    // Editor-level options applied while rendering JSON.
    staticEditorOptions?: StaticEditorOptions;
    // renderToHTMLString options — nodeMapping/markMapping for custom nodes, returning HTML strings.
    options?: HTMLStringRendererOptions;
    // Defaults to true (built-in allowlist), for HTML strings and the HTML
    // rendered from JSON. Pass a function for your own sanitizer, or false to
    // render trusted HTML as-is.
    sanitize?: boolean | ((html: string) => string);
    // Content preset, defaults to "block". Use "document" for RichTextEditor output.
    preset?: StaticRendererPreset;
    // A Shiki highlighter with the github-light and github-dark themes loaded; code blocks in loaded languages get the editor's syntax colors.
    highlighter?: CodeHighlighter;
  };

  // The output goes through {@html}, so it is sanitized unless the caller
  // opts out with `sanitize={false}` for trusted HTML.
  const toSafeHtml = (
    html: string,
    sanitize: StaticRendererProps["sanitize"] = true
  ) => {
    if (typeof sanitize === "function") {
      return sanitize(html);
    }
    return sanitize ? sanitizeHtml(html) : html;
  };

  const resolveUniqueExtensions = (extensions: Extensions) => {
    const byName = new Map<string, (typeof extensions)[number]>();
    for (const extension of extensions) {
      byName.set(extension.name, extension);
    }
    return [...byName.values()];
  };
</script>

<script lang="ts">
  import { renderToHTMLString } from "@tiptap/static-renderer/pm/html-string";

  import { highlightCodeBlocksInHtml } from "./highlight";
  import { cn } from "./lib/utils";

  const {
    as = "div",
    class: className,
    content,
    extensions,
    staticEditorOptions,
    options,
    sanitize,
    preset = "block",
    highlighter,
    ...props
  }: StaticRendererProps = $props();

  const html = $derived.by(() => {
    const isHtml = typeof content === "string";
    const safe = toSafeHtml(
      isHtml
        ? content
        : renderToHTMLString({
            content,
            extensions: resolveUniqueExtensions(extensions ?? []),
            options,
            staticEditorOptions,
          }),
      sanitize
    );
    // As in React, a codeBlock mapping passed in options replaces highlighting.
    return highlighter && (isHtml || !options?.nodeMapping?.codeBlock)
      ? highlightCodeBlocksInHtml(safe, highlighter)
      : safe;
  });
</script>

<svelte:element
  this={as}
  {...props}
  class={cn("rte-static-renderer editorcn-content", className)}
  data-preset={preset}
>
  {@html html}
</svelte:element>
