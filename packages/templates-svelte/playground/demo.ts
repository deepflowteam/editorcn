// Demo content for the playground, copied from the React docs demos
// (apps/web/src/components/template-demo.tsx, editor-preview.tsx,
// block-editor-preview.tsx and lib/mention-people.ts).
import type { MentionItem } from "@editorcn/extensions-svelte/mention";
import type { JSONContent } from "@tiptap/core";

import type { CommentItem } from "../src/comment-box";

const avatar = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=64&h=64&fit=crop&crop=faces`;

export const PEOPLE: MentionItem[] = [
  {
    avatar: avatar("1494790108377-be9c29b29330"),
    description: "Analytics lead",
    id: "1",
    label: "Ada Lovelace",
  },
  {
    avatar: avatar("1500648767791-00dcc994a43e"),
    description: "Security engineer",
    id: "2",
    label: "Alan Turing",
  },
  {
    avatar: avatar("1438761681033-6461ffad8d80"),
    description: "Compiler team",
    id: "3",
    label: "Grace Hopper",
  },
  {
    avatar: avatar("1507003211169-0a1dd7228f2d"),
    description: "Kernel maintainer",
    id: "4",
    label: "Linus Torvalds",
  },
  {
    avatar: avatar("1534528741775-53994a69daeb"),
    description: "Flight software lead",
    id: "5",
    label: "Margaret Hamilton",
  },
];

export const searchPeople = (query: string) =>
  PEOPLE.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()));

export const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=96&h=96&fit=crop&crop=faces&auto=format&q=80`;

const ago = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const text = (value: string, mark?: string) => ({
  marks: mark ? [{ type: mark }] : undefined,
  text: value,
  type: "text",
});

const doc = (...content: ReturnType<typeof text>[]) => ({
  content: [{ content, type: "paragraph" }],
  type: "doc",
});

export const DEMO_COMMENTS: CommentItem[] = [
  {
    author: {
      avatar: photo("1494790108377-be9c29b29330"),
      description: "Product designer",
      id: "maya",
      name: "Maya Lindqvist",
    },
    content: doc(
      text("The new toolbar feels much lighter. Can we get a "),
      text("table shortcut", "bold"),
      text(" in the next release?")
    ),
    createdAt: ago(180),
    id: "c1",
    reactions: [
      { count: 3, emoji: "👍" },
      { count: 1, emoji: "🎉", reacted: true },
    ],
    replies: [
      {
        author: {
          avatar: photo("1500648767791-00dcc994a43e"),
          description: "Frontend engineer",
          id: "leo",
          name: "Leo Fischer",
        },
        content: doc(text("+1, tables are the main thing I'm missing.")),
        createdAt: ago(150),
        id: "c1-r1",
        reactions: [{ count: 2, emoji: "👍" }],
      },
      {
        author: {
          avatar: photo("1534528741775-53994a69daeb"),
          id: "you",
          name: "Sofia Martins",
        },
        content: doc(
          text("@Leo Fischer "),
          text("same here", "italic"),
          text(". Happy to help test it.")
        ),
        createdAt: ago(40),
        id: "c1-r2",
      },
    ],
  },
  {
    author: {
      avatar: photo("1507003211169-0a1dd7228f2d"),
      description: "Engineering manager",
      id: "daniel",
      name: "Daniel Ortiz",
    },
    content: doc(
      text("Agreed. I'd also love "),
      text("Mod+Shift+T", "code"),
      text(" to insert a 3×3 table so we skip the dialog.")
    ),
    createdAt: ago(95),
    id: "c2",
    reactions: [{ count: 2, emoji: "👀" }],
  },
  {
    author: {
      avatar: photo("1438761681033-6461ffad8d80"),
      description: "Product manager",
      id: "priya",
      name: "Priya Raman",
    },
    content: doc(
      text("Added it to the roadmap. I'll share a draft by "),
      text("Friday", "italic"),
      text(".")
    ),
    createdAt: ago(12),
    id: "c3",
  },
];

export const DEMO_EMAIL: JSONContent = {
  content: [
    { content: [text("Hi Maya,")], type: "paragraph" },
    {
      content: [
        text("Thanks for trying editorcn. Your trial includes "),
        text("every template", "bold"),
        text(", and here are a few things to try first:"),
      ],
      type: "paragraph",
    },
    {
      content: [
        "Install the comment box",
        "Add a toolbar",
        "Share a draft",
      ].map((item) => ({
        content: [{ content: [text(item)], type: "paragraph" }],
        type: "listItem",
      })),
      type: "bulletList",
    },
    { content: [text("Best, Sofia")], type: "paragraph" },
  ],
  type: "doc",
};

export const DEMO_NOTE: JSONContent = {
  content: [
    {
      content: [
        text("Notes from Monday's planning call. Type "),
        text("/", "code"),
        text(" on a new line to add a block, or drag the handle to move one."),
      ],
      type: "paragraph",
    },
    { attrs: { level: 2 }, content: [text("Decisions")], type: "heading" },
    {
      content: [
        "Ship the note page template this week",
        "Keep the free version to one page, no sidebar",
      ].map((item) => ({
        content: [{ content: [text(item)], type: "paragraph" }],
        type: "listItem",
      })),
      type: "bulletList",
    },
    { attrs: { level: 2 }, content: [text("Next steps")], type: "heading" },
    {
      content: [
        ["Write the docs page", true],
        ["Record a short demo", false],
        ["Share it in the changelog", false],
      ].map(([item, checked]) => ({
        attrs: { checked },
        content: [{ content: [text(item as string)], type: "paragraph" }],
        type: "taskItem",
      })),
      type: "taskList",
    },
    {
      content: [text("Ship small, then listen.", "italic")],
      type: "blockquote",
    },
  ],
  type: "doc",
};

export const DEMO_DESCRIPTION: JSONContent = {
  content: [
    {
      content: [
        text("A "),
        text("rich text editor", "bold"),
        text(
          " for React that installs with the shadcn CLI and lands in your project as code you own."
        ),
      ],
      type: "paragraph",
    },
  ],
  type: "doc",
};

export const BLOCK_EDITOR_CONTENT = `
<h1 style="text-align: center;">Block Editor</h1>
<p>A block-style editor built on <strong>Tiptap</strong> and <strong>shadcn/ui</strong>. Type <code>/</code> to open the command menu and insert blocks, or <code>@</code> to mention someone like <span data-type="mention" data-id="1" data-label="Ada Lovelace"></span>. Drag the handle on the left to reorder any block.</p>
<h2>Text Formatting</h2>
<p>Select any text to see the <strong>bubble menu</strong> with <em>formatting</em> options. You can also use <u>underline</u>, <s>strikethrough</s>, and <code>inline code</code>.</p>
<h2>AI Writing</h2>
<p>Select the sentence below and click <strong>Ask AI</strong> in the bubble menu, or type <code>/ai</code> on an empty line. This demo plays back sample replies; connect any model through a transport.</p>
<p>Our editor let you write, edit and format documents quick, and it stay out of you way.</p>
<h2>Task List</h2>
<ul data-type="taskList">
   <li data-type="taskItem" data-checked="true">Design the component API</li>
   <li data-type="taskItem" data-checked="true">Build the slash command menu</li>
   <li data-type="taskItem" data-checked="false">Add table support</li>
   <li data-type="taskItem" data-checked="false">Write documentation</li>
</ul>
<h2>Table</h2>
<p>Use <code>/table</code> to insert a table. Resize columns by dragging the handles.</p>
<table>
  <thead>
    <tr>
      <th>Feature</th>
      <th>Status</th>
      <th>Priority</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Bubble menu</td>
      <td>Done</td>
      <td>High</td>
    </tr>
    <tr>
      <td>Drag handles</td>
      <td>Done</td>
      <td>High</td>
    </tr>
    <tr>
      <td>Tables</td>
      <td>In progress</td>
      <td>Medium</td>
    </tr>
  </tbody>
</table>
<h2>Code Block with Syntax Highlighting</h2>
<pre><code class="language-javascript">import { BlockEditor } from "@editorcn/block-editor";
import { StarterKit } from "@tiptap/starter-kit";

function MyEditor() {
  const editor = useEditor({
    extensions: [StarterKit],
  });

  return &lt;BlockEditor editor={editor} /&gt;;
}</code></pre>
<h2>Mermaid Diagram</h2>
<p>Type <code>/diagram</code> to insert one. Hover a diagram to copy, edit or delete it; edit shows the source next to a live preview.</p>
<div data-type="mermaid"><pre><code class="language-mermaid">graph LR
  A[Write Mermaid] --&gt; B{Looks right?}
  B --&gt;|Yes| C[Apply]
  B --&gt;|No| D[Edit the source]
  D --&gt; B</code></pre></div>
<h2>Callout</h2>
<div data-type="callout" data-variant="info"><p>Type <code>/callout</code> to insert a callout, or <code>&gt; [!WARNING]</code> and a space. Click the icon to switch between info, tip, warning, danger, and note.</p></div>
<h2>Blockquote</h2>
<blockquote><p>Block-level content with drag handles for reordering. Every block can be moved, edited, or deleted independently.</p></blockquote>
<h2>Text Alignment</h2>
<p style="text-align: center;">Center-aligned text — great for headings.</p>
<p style="text-align: right;">Right-aligned text — useful for annotations.</p>
<h2>Images &amp; Links</h2>
<p>Type <code>/image</code> to insert an image by URL. Links are auto-detected and open in a new tab. Drag handles let you reorder any block — try it on this paragraph.</p>
`.trim();

export const EDITOR_CONTENT = `
<h1 style="text-align: center;">Welcome to editorcn</h1>
<p>A rich text editor built on <a href="https://tiptap.dev/">Tiptap</a> and <strong>shadcn/ui</strong>. Every control in the toolbar is a standalone component — pick the ones you need, build your own layout.</p>
<hr>
<h2>Text Formatting</h2>
<p>Use the toolbar to apply <strong>bold</strong>, <em>italic</em>, <u>underline</u>, <s>strikethrough</s>, <mark>highlighted text</mark>, H<sub>2</sub>O (subscript), and E=mc<sup>2</sup> (superscript). Inline <code>code</code> is also supported.</p>
<h2>AI Writing</h2>
<p>Select the sentence below and click <strong>Ask AI</strong> in the bubble menu, or use the sparkles button in the toolbar. This demo plays back sample replies; connect any model through a transport.</p>
<p>Our editor let you write, edit and format documents quick, and it stay out of you way.</p>
<h2>Headings</h2>
<h3>Heading 3 — Section Title</h3>
<p>Headings from H1 through H6 are available. This editor uses six levels for deep document structure.</p>
<h4>Heading 4 — Subsection</h4>
<p>Nested content under a section. H4 works well for grouped items within an H3 section.</p>
<h5>Heading 5 — Detail</h5>
<p>Fine-grained headings for technical documentation or nested outlines.</p>
<h2>Lists</h2>
<p>Organize content with <strong>bullet lists</strong> and <strong>ordered lists</strong>:</p>
<ul>
  <li>Bullet list item one</li>
  <li>Bullet list with <strong>bold</strong> and <em>italic</em> text</li>
  <li>Nested bullet
    <ul>
      <li>Indented sub-item</li>
      <li>Another sub-item</li>
    </ul>
  </li>
</ul>
<ol>
  <li>First ordered item</li>
  <li>Second ordered item with a <a href="#">link</a></li>
  <li>Third ordered item</li>
</ol>
<h2>Mentions</h2>
<p>Type <code>@</code> to mention someone, like <span data-type="mention" data-id="3" data-label="Grace Hopper"></span>. The picker filters as you type and inserts a mention with a stable id.</p>
<h2>Callouts</h2>
<div data-type="callout" data-variant="tip"><p>Use the <strong>callout</strong> button in the toolbar, or type <code>&gt; [!NOTE]</code> and a space, to highlight a note, tip, or warning. Click the icon to change its type.</p></div>
<h2>Blockquote &amp; Code</h2>
<blockquote><p>A well-placed blockquote adds authority. The left border uses your theme's border color.</p></blockquote>
<p>For longer code snippets, use a <strong>code block</strong>:</p>
<pre><code class="language-javascript">function greet(name) {
  return \`Hello, \${name}! Welcome to editorcn.\`;
}</code></pre>
<h2>Diagrams</h2>
<p>Use the <strong>diagram</strong> button in the toolbar to add a Mermaid diagram. Hover it to copy, edit or delete it:</p>
<div data-type="mermaid"><pre><code class="language-mermaid">graph LR
  A[Write Mermaid] --&gt; B{Looks right?}
  B --&gt;|Yes| C[Apply]
  B --&gt;|No| D[Edit the source]
  D --&gt; B</code></pre></div>
<h2>Alignment</h2>
<p style="text-align: left;">Left aligned — the default for most content.</p>
<p style="text-align: center;">Center aligned — great for headings or callouts.</p>
<p style="text-align: right;">Right aligned — useful for captions or annotations.</p>
<p style="text-align: justify;">Justified text stretches each line to fill the container width, creating clean edges on both sides. This works best for longer paragraphs where readability matters.</p>
<h2>Embeds</h2>
<p>Use the <strong>YouTube</strong> and <strong>Twitter</strong> buttons in the toolbar to paste a URL and embed content. Select an embed to see the resize handles — drag to resize. Embeds maintain their dimensions in the document and can be aligned left, center, or right.</p>
<h2>Table</h2>
<p>Tables use fixed-width columns that you can resize by dragging the handles on column edges. Hover over the table to see the controls.</p>
<table>
  <thead>
    <tr>
      <th>Extension</th>
      <th>Type</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Table</td>
      <td>Block</td>
      <td>Resizing</td>
    </tr>
    <tr>
      <td>Image</td>
      <td>Block</td>
      <td>Placeholder</td>
    </tr>
    <tr>
      <td>Highlight</td>
      <td>Mark</td>
      <td>Active</td>
    </tr>
  </tbody>
</table>
<hr>
<p style="text-align: center; color: var(--muted-foreground);">Built with Tiptap, shadcn/ui, and TypeScript. MIT licensed.</p>
`.trim();
