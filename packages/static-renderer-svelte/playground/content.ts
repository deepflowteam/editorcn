// Sample content for the playground: rich JSON and an HTML string with XSS payloads.
import type { JSONContent } from "@tiptap/core";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyleKit } from "@tiptap/extension-text-style";
import { StarterKit } from "@tiptap/starter-kit";

// A raster image drawn locally, so the playground works offline.
const imageSource = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 160;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 480, 160);
    gradient.addColorStop(0, "#6366f1");
    gradient.addColorStop(1, "#ec4899");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 480, 160);
    context.fillStyle = "#fff";
    context.font = "bold 28px sans-serif";
    context.fillText("editorcn image", 24, 90);
  }
  return canvas.toDataURL("image/png");
})();

export const extensions = [
  StarterKit,
  Highlight.configure({ multicolor: true }),
  TextStyleKit,
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  TableKit,
  TaskList,
  TaskItem.configure({ nested: true }),
  Image,
  Subscript,
  Superscript,
];

const text = (value: string, marks?: JSONContent["marks"]): JSONContent => ({
  text: value,
  type: "text",
  ...(marks ? { marks } : {}),
});
const paragraph = (...content: JSONContent[]): JSONContent => ({
  content,
  type: "paragraph",
});
const item = (type: string, value: string, attrs?: JSONContent["attrs"]) => ({
  ...(attrs ? { attrs } : {}),
  content: [paragraph(text(value))],
  type,
});

export const json: JSONContent = {
  content: [
    {
      attrs: { level: 1 },
      content: [text("Rendered from JSON")],
      type: "heading",
    },
    {
      attrs: { level: 2, textAlign: "center" },
      content: [text("A centered heading")],
      type: "heading",
    },
    paragraph(
      text("bold", [{ type: "bold" }]),
      text(", "),
      text("italic", [{ type: "italic" }]),
      text(", "),
      text("underline", [{ type: "underline" }]),
      text(", "),
      text("strike", [{ type: "strike" }]),
      text(", "),
      text("inline code", [{ type: "code" }]),
      text(", "),
      text("a link", [
        { attrs: { href: "https://example.com" }, type: "link" },
      ]),
      text(", "),
      text("highlight", [{ attrs: { color: "#fef08a" }, type: "highlight" }]),
      text(", "),
      text("red text", [{ attrs: { color: "#dc2626" }, type: "textStyle" }]),
      text(", H"),
      text("2", [{ type: "subscript" }]),
      text("O and x"),
      text("2", [{ type: "superscript" }]),
      text(".")
    ),
    {
      content: [
        item("listItem", "Bullet one"),
        {
          content: [
            paragraph(text("Bullet two")),
            {
              content: [item("listItem", "Nested bullet")],
              type: "bulletList",
            },
          ],
          type: "listItem",
        },
      ],
      type: "bulletList",
    },
    {
      attrs: { start: 3 },
      content: [item("listItem", "Starts at three"), item("listItem", "Four")],
      type: "orderedList",
    },
    {
      content: [
        item("taskItem", "Done task", { checked: true }),
        item("taskItem", "Open task", { checked: false }),
      ],
      type: "taskList",
    },
    { content: [paragraph(text("A blockquote."))], type: "blockquote" },
    {
      attrs: { language: "typescript" },
      content: [
        text(
          'export const greet = (name: string) => {\n  return "Hello, " + name;\n};'
        ),
      ],
      type: "codeBlock",
    },
    {
      attrs: { language: "css" },
      content: [text(".card {\n  color: red;\n}")],
      type: "codeBlock",
    },
    { type: "horizontalRule" },
    { attrs: { alt: "Gradient", src: imageSource }, type: "image" },
    {
      content: [
        {
          content: [item("tableHeader", "Name"), item("tableHeader", "Role")],
          type: "tableRow",
        },
        {
          content: [item("tableCell", "Ada"), item("tableCell", "Engineer")],
          type: "tableRow",
        },
        {
          content: [item("tableCell", "Spans two columns", { colspan: 2 })],
          type: "tableRow",
        },
      ],
      type: "table",
    },
  ],
  type: "doc",
};

export const html = `<h2>Rendered from an HTML string</h2>
<p>Trusted markup stays: <strong>bold</strong>, <em>italic</em>, <a href="https://example.com">link</a>.</p>
<p data-testid="xss-img"><img src="x-missing.png" onerror="window.__xss = 'onerror'" alt="broken"></p>
<script>window.__xss = "script"</script>
<p><a data-testid="xss-link" href="javascript:window.__xss='link'">javascript: link</a></p>
<pre><code class="language-typescript">const answer: number = 42;</code></pre>`;
