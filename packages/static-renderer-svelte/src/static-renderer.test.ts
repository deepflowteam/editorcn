import { cleanup, render } from "@testing-library/svelte";
import type { JSONContent } from "@tiptap/core";
import { getSchema } from "@tiptap/core";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { Node } from "@tiptap/pm/model";
import { StarterKit } from "@tiptap/starter-kit";
import { serializeChildrenToHTMLString } from "@tiptap/static-renderer/pm/html-string";
import { afterEach, describe, expect, it } from "vitest";

import { sanitizeHtml, StaticRenderer } from "./index";
import type { StaticRendererProps } from "./index";

const text = (value: string, marks?: JSONContent["marks"]): JSONContent => ({
  text: value,
  type: "text",
  ...(marks ? { marks } : {}),
});
const paragraph = (value: string, marks?: JSONContent["marks"]) => ({
  content: [text(value, marks)],
  type: "paragraph",
});
const doc = (...content: JSONContent[]): JSONContent => ({
  content,
  type: "doc",
});

const extensions = [StarterKit, Highlight, TableKit, TaskList, TaskItem, Image];

const renderRoot = (props: StaticRendererProps) => {
  const { container } = render(StaticRenderer, { props });
  const root = container.firstElementChild;
  if (!(root instanceof HTMLElement)) {
    throw new Error("the renderer did not render an element");
  }
  return root;
};

// Svelte puts an anchor comment before {@html} content.
const innerHtml = (element: Element | null | undefined) =>
  element?.innerHTML.replaceAll("<!---->", "");

describe(StaticRenderer, () => {
  afterEach(() => {
    cleanup();
  });

  it("renders JSON content to HTML", () => {
    const root = renderRoot({
      content: doc(
        { attrs: { level: 2 }, content: [text("Title")], type: "heading" },
        paragraph("bold", [{ type: "bold" }]),
        {
          content: [
            {
              attrs: { checked: true },
              content: [paragraph("done")],
              type: "taskItem",
            },
          ],
          type: "taskList",
        },
        {
          content: [
            {
              content: [{ content: [paragraph("cell")], type: "tableCell" }],
              type: "tableRow",
            },
          ],
          type: "table",
        },
        {
          attrs: { alt: "alt", src: "https://example.com/a.png" },
          type: "image",
        }
      ),
      extensions,
    });
    expect(root.querySelector("h2")?.textContent).toBe("Title");
    expect(root.querySelector("p strong")?.textContent).toBe("bold");
    expect(
      root.querySelector('ul[data-type="taskList"] li[data-checked="true"]')
    ).not.toBeNull();
    expect(root.querySelector("table td")?.textContent).toBe("cell");
    expect(root.querySelector("img")?.getAttribute("src")).toBe(
      "https://example.com/a.png"
    );
  });

  it("renders HTML strings", () => {
    const root = renderRoot({ content: "<h1>Hi</h1><p>there</p>" });
    expect(innerHtml(root)).toBe("<h1>Hi</h1><p>there</p>");
  });

  it("renders a ProseMirror node", () => {
    const schema = getSchema([StarterKit]);
    const node = Node.fromJSON(schema, doc(paragraph("from a node")));
    const root = renderRoot({ content: node, extensions: [StarterKit] });
    expect(innerHtml(root)).toBe("<p>from a node</p>");
  });

  it("sets the root classes, preset and attributes", () => {
    const root = renderRoot({
      "aria-label": "Comment",
      class: ["text-sm", { "font-bold": true }],
      content: "<p>x</p>",
      id: "comment",
    });
    expect(root.tagName).toBe("DIV");
    expect(root.className).toBe(
      "rte-static-renderer editorcn-content text-sm font-bold"
    );
    expect(root.dataset.preset).toBe("block");
    expect(root.id).toBe("comment");
    expect(root.getAttribute("aria-label")).toBe("Comment");
  });

  it("renders the element given in as, with the preset given", () => {
    const root = renderRoot({
      as: "article",
      content: "<p>x</p>",
      preset: "document",
    });
    expect(root.tagName).toBe("ARTICLE");
    expect(root.dataset.preset).toBe("document");
  });

  it("dedupes extensions by name", () => {
    const root = renderRoot({
      content: doc(paragraph("once")),
      extensions: [StarterKit, StarterKit],
    });
    expect(innerHtml(root)).toBe("<p>once</p>");
  });

  it("applies string node and mark mappings", () => {
    const root = renderRoot({
      content: doc(paragraph("mapped", [{ type: "bold" }])),
      extensions,
      options: {
        markMapping: {
          bold: ({ children }) =>
            `<b>${serializeChildrenToHTMLString(children)}</b>`,
        },
        nodeMapping: {
          paragraph: ({ children }) =>
            `<section>${serializeChildrenToHTMLString(children)}</section>`,
        },
      },
      sanitize: false,
    });
    expect(innerHtml(root)).toBe("<section><b>mapped</b></section>");
  });

  it("applies staticEditorOptions", () => {
    const root = renderRoot({
      content: doc(paragraph("rtl")),
      extensions: [StarterKit],
      sanitize: (html) => html,
      staticEditorOptions: { textDirection: "rtl" },
    });
    expect(root.querySelector("p")?.getAttribute("dir")).toBe("rtl");
  });

  it("updates when the content changes", async () => {
    const { container, rerender } = render(StaticRenderer, {
      props: { content: "<p>one</p>" },
    });
    await rerender({ content: doc(paragraph("two")), extensions });
    expect(innerHtml(container.firstElementChild)).toBe("<p>two</p>");
  });

  it("exports the sanitizer", () => {
    expect(sanitizeHtml('<p onclick="x">x</p>')).toBe("<p>x</p>");
  });
});
