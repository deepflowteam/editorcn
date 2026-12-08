import {
  act,
  cleanup,
  fireEvent,
  render,
  waitFor,
} from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import EmbedEditor from "./__tests__/embed-editor-harness.svelte";
import { extractTweetId, TwitterEmbed } from "./twitter-embed";
import { YouTubeEmbed } from "./youtube-embed";
import { getYouTubeId } from "./youtube-node-view.svelte";

const VIDEO_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
// A paragraph first, so the embed does not start out selected.
const YOUTUBE_HTML = `<p>Intro</p><div data-type="youtube" data-src="${VIDEO_URL}"></div>`;
const TWEET_HTML =
  '<p>Intro</p><div data-type="twitter" data-tweet-id="20"></div>';

const renderEditor = async (content: string, editable = true) => {
  const view = render(EmbedEditor, { props: { content, editable } });
  await waitFor(() => {
    expect(view.container.querySelector(".ProseMirror")).not.toBeNull();
  });
  const editor = view.component.getEditor();
  if (!editor) {
    throw new Error("editor was not created");
  }
  return { ...view, editor };
};

const firstNode = (editor: Editor, type: string) => {
  let found: { pos: number; attrs: Record<string, unknown> } | null = null;
  editor.state.doc.descendants((node, pos) => {
    if (!found && node.type.name === type) {
      // A plain copy: ProseMirror's attrs object has no prototype.
      found = { attrs: { ...node.attrs }, pos };
    }
  });
  return found as { pos: number; attrs: Record<string, unknown> } | null;
};

const selectNode = async (editor: Editor, type: string) => {
  const node = firstNode(editor, type);
  if (!node) {
    throw new Error(`no ${type} node`);
  }
  await act(() => {
    editor.commands.setNodeSelection(node.pos);
  });
};

/** Finds a button by its aria-label, title or text. */
const button = (root: ParentNode, label: string) => {
  const element =
    root.querySelector<HTMLButtonElement>(
      `button[aria-label="${label}"], button[title="${label}"]`
    ) ??
    [...root.querySelectorAll("button")].find(
      (item) => item.textContent?.trim() === label
    );
  if (!element) {
    throw new Error(`button "${label}" not found`);
  }
  return element;
};

/**
 * Types `text` at the cursor. The last character goes through ProseMirror's
 * text input, which runs the input rules, as typing would.
 */
const typeText = (editor: Editor, text: string) => {
  editor.commands.insertContent(text.slice(0, -1));
  const { view } = editor;
  const { from, to } = view.state.selection;
  const last = text.slice(-1);
  const handled = view.someProp("handleTextInput", (handler) =>
    handler(view, from, to, last, () =>
      view.state.tr.insertText(last, from, to)
    )
  );
  if (!handled) {
    view.dispatch(view.state.tr.insertText(last, from, to));
  }
};

/** The extension's markdown tokenizer and renderer, called directly. */
const markdownSpec = (extension: typeof YouTubeEmbed) => {
  const { markdownTokenizer, renderMarkdown } = extension.config;
  return {
    parse: (src: string) => {
      const token = markdownTokenizer?.tokenize(src, [], {} as never);
      return token ? (token.attributes as Record<string, unknown>) : undefined;
    },
    render: (attrs: Record<string, unknown>) =>
      renderMarkdown?.({ attrs }, {} as never, {} as never) ?? "",
  };
};

// happy-dom does no layout: size elements from their inline style, and give
// everything else the width of an 800px editor.
const mockLayout = () => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(
    function offsetWidth(this: HTMLElement) {
      return Number.parseFloat(this.style.width) || 800;
    }
  );
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(
    function offsetHeight(this: HTMLElement) {
      return Number.parseFloat(this.style.height) || 450;
    }
  );
};

describe("YouTubeEmbed extension", () => {
  afterEach(() => {
    cleanup();
  });

  it("reads YouTube ids from every URL form", () => {
    for (const url of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtu.be/dQw4w9WgXcQ",
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
      "https://youtube.com/shorts/dQw4w9WgXcQ",
      "https://youtube.com/live/dQw4w9WgXcQ",
      "https://youtube.com/v/dQw4w9WgXcQ",
      "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
      " dQw4w9WgXcQ ",
    ]) {
      expect(getYouTubeId(url)).toBe("dQw4w9WgXcQ");
    }
    expect(getYouTubeId("https://example.com")).toBeNull();
  });

  it("parses and renders its attributes as data attributes", async () => {
    const { editor } = await renderEditor(
      `<p>Intro</p><div data-type="youtube" data-src="${VIDEO_URL}" data-width="640" data-height="360" data-align="left"></div>`
    );
    expect(firstNode(editor, "youtube")?.attrs).toStrictEqual({
      align: "left",
      height: 360,
      src: VIDEO_URL,
      width: 640,
    });
    const html = editor.getHTML();
    expect(html).toContain('data-type="youtube"');
    expect(html).toContain(`data-src="${VIDEO_URL}"`);
    expect(html).toContain('data-width="640"');
    expect(html).toContain('data-height="360"');
    expect(html).toContain('data-align="left"');
  });

  it("defaults to 560 × 315, centered", async () => {
    const { editor } = await renderEditor(YOUTUBE_HTML);
    expect(firstNode(editor, "youtube")?.attrs).toStrictEqual({
      align: "center",
      height: 315,
      src: VIDEO_URL,
      width: 560,
    });
  });

  it("round-trips through its markdown spec", () => {
    const { parse, render: renderMarkdown } = markdownSpec(YouTubeEmbed);
    const markdown = renderMarkdown({
      align: "left",
      height: 360,
      src: VIDEO_URL,
      width: 640,
    });
    expect(markdown.startsWith(":::youtube {")).toBeTruthy();
    expect(markdown.endsWith(" :::")).toBeTruthy();
    expect(parse(markdown)).toStrictEqual({
      align: "left",
      height: 360,
      src: VIDEO_URL,
      width: 640,
    });
    // `src` is required.
    expect(parse(":::youtube {width=640} :::")).toBeUndefined();
  });

  it("inserts an embed with setYouTubeEmbed", async () => {
    const { editor } = await renderEditor("<p></p>");
    await act(() => {
      editor.commands.setYouTubeEmbed(VIDEO_URL);
    });
    expect(firstNode(editor, "youtube")?.attrs.src).toBe(VIDEO_URL);
  });

  it("turns a typed YouTube URL into an embed", async () => {
    const { editor } = await renderEditor("<p></p>");
    await act(() => {
      editor.commands.focus("end");
      typeText(editor, "https://youtu.be/dQw4w9WgXcQ");
    });
    expect(firstNode(editor, "youtube")?.attrs.src).toBe(
      "https://youtu.be/dQw4w9WgXcQ"
    );
  });
});

describe("YouTube node view", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders a privacy-enhanced iframe at the node's size", async () => {
    const { container } = await renderEditor(YOUTUBE_HTML);
    const iframe = container.querySelector<HTMLIFrameElement>(
      ".node-youtube [data-node-view-wrapper] .rte-embed iframe"
    );
    expect(iframe?.getAttribute("src")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
    );
    expect(iframe?.classList.contains("rte-embed-iframe")).toBeTruthy();
    const wrapper = container.querySelector<HTMLElement>(".rte-embed-wrapper");
    expect(wrapper?.dataset.align).toBe("center");
    const embed = container.querySelector<HTMLElement>(".rte-embed");
    expect(embed?.style.width).toBe("560px");
    expect(embed?.style.height).toBe("315px");
    expect(embed?.style.minWidth).toBe("320px");
  });

  it("shows the toolbar and resize handles only while selected", async () => {
    const { container, editor } = await renderEditor(YOUTUBE_HTML);
    expect(container.querySelector(".rte-embed-selector")).toBeNull();
    await selectNode(editor, "youtube");
    expect(container.querySelector(".rte-embed-selector")).not.toBeNull();
    expect(container.querySelectorAll(".rte-resize-handle")).toHaveLength(5);
    expect(
      container.querySelector<HTMLElement>(".rte-embed-wrapper")?.dataset
        .selected
    ).toBe("true");
  });

  it("hides the toolbar when the editor is read-only", async () => {
    const { container, editor } = await renderEditor(YOUTUBE_HTML, false);
    await selectNode(editor, "youtube");
    expect(container.querySelector(".rte-embed-selector")).toBeNull();
  });

  it("aligns the embed", async () => {
    const { container, editor } = await renderEditor(YOUTUBE_HTML);
    await selectNode(editor, "youtube");
    const left = button(container, "Align Left");
    await fireEvent.click(left);
    expect(firstNode(editor, "youtube")?.attrs.align).toBe("left");
    expect(
      container.querySelector<HTMLElement>(".rte-embed-wrapper")?.dataset.align
    ).toBe("left");
    expect(
      button(container, "Align Left").classList.contains(
        "rte-embed-selector-btn--active"
      )
    ).toBeTruthy();
  });

  it("applies a width preset relative to the editor, keeping 16:9", async () => {
    mockLayout();
    const { container, editor } = await renderEditor(YOUTUBE_HTML);
    await selectNode(editor, "youtube");
    await fireEvent.click(button(container, "50%"));
    expect(firstNode(editor, "youtube")?.attrs).toMatchObject({
      height: 225,
      width: 400,
    });
    // Never below the minimum width.
    await fireEvent.click(button(container, "25%"));
    expect(firstNode(editor, "youtube")?.attrs).toMatchObject({
      height: 180,
      width: 320,
    });
  });

  it("resizes from the right handle with the aspect ratio locked", async () => {
    mockLayout();
    const { container, editor } = await renderEditor(YOUTUBE_HTML);
    await selectNode(editor, "youtube");
    const handle = container.querySelector<HTMLElement>(
      ".rte-resize-handle--right"
    );
    await fireEvent.mouseDown(handle as HTMLElement, {
      clientX: 100,
      clientY: 0,
    });
    expect(document.body.style.cursor).toBe("ew-resize");
    await fireEvent.mouseMove(document, { clientX: 200, clientY: 0 });
    expect(
      container.querySelector(".rte-embed-resize-badge")?.textContent
    ).toBe("660 × 371 px");
    await fireEvent.mouseUp(document);
    expect(firstNode(editor, "youtube")?.attrs).toMatchObject({
      height: 371,
      width: 660,
    });
    expect(container.querySelector(".rte-embed-resize-badge")).toBeNull();
    expect(document.body.style.cursor).toBe("");
  });

  it("resizes from the bottom handle, deriving the width", async () => {
    mockLayout();
    const { container, editor } = await renderEditor(YOUTUBE_HTML);
    await selectNode(editor, "youtube");
    const handle = container.querySelector<HTMLElement>(
      ".rte-resize-handle--bottom"
    );
    await fireEvent.mouseDown(handle as HTMLElement, {
      clientX: 0,
      clientY: 0,
    });
    await fireEvent.mouseMove(document, { clientX: 0, clientY: 45 });
    await fireEvent.mouseUp(document);
    expect(firstNode(editor, "youtube")?.attrs).toMatchObject({
      height: 360,
      width: 640,
    });
  });

  it("edits the video URL", async () => {
    const { container, editor } = await renderEditor(YOUTUBE_HTML);
    await selectNode(editor, "youtube");
    await fireEvent.click(button(container, "Edit URL"));
    const input = container.querySelector<HTMLInputElement>(
      ".rte-embed-selector-input"
    );
    expect(input?.value).toBe(VIDEO_URL);
    expect(document.activeElement).toBe(input);
    await fireEvent.input(input as HTMLInputElement, {
      target: { value: "https://youtu.be/aaaaaaaaaaa" },
    });
    await fireEvent.keyDown(input as HTMLInputElement, { key: "Enter" });
    expect(firstNode(editor, "youtube")?.attrs.src).toBe(
      "https://youtu.be/aaaaaaaaaaa"
    );
    expect(container.querySelector(".rte-embed-selector-input")).toBeNull();
    expect(container.querySelector("iframe")?.getAttribute("src")).toBe(
      "https://www.youtube-nocookie.com/embed/aaaaaaaaaaa"
    );
  });

  it("cancels URL editing with Escape", async () => {
    const { container, editor } = await renderEditor(YOUTUBE_HTML);
    await selectNode(editor, "youtube");
    await fireEvent.click(button(container, "Edit URL"));
    const input = container.querySelector<HTMLInputElement>(
      ".rte-embed-selector-input"
    );
    await fireEvent.keyDown(input as HTMLInputElement, { key: "Escape" });
    expect(container.querySelector(".rte-embed-selector-input")).toBeNull();
    expect(firstNode(editor, "youtube")?.attrs.src).toBe(VIDEO_URL);
  });

  it("opens the video on YouTube", async () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const { container, editor } = await renderEditor(
      '<p>Intro</p><div data-type="youtube" data-src="dQw4w9WgXcQ"></div>'
    );
    await selectNode(editor, "youtube");
    await fireEvent.click(button(container, "Open video in YouTube"));
    expect(open).toHaveBeenCalledWith(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "_blank"
    );
  });

  it("deletes the embed", async () => {
    const { container, editor } = await renderEditor(YOUTUBE_HTML);
    await selectNode(editor, "youtube");
    await fireEvent.click(button(container, "Delete Embed"));
    expect(firstNode(editor, "youtube")).toBeNull();
  });
});

describe("RichTextEditor.YouTubeEmbed", () => {
  afterEach(() => {
    cleanup();
  });

  it("inserts the pasted URL from the dialog", async () => {
    const { container, editor } = await renderEditor("<p></p>");
    const trigger = button(container, "Embed YouTube video");
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    await fireEvent.click(trigger);
    const dialog = document.querySelector<HTMLElement>("[role=dialog]");
    expect(dialog?.textContent).toContain("Paste a YouTube video URL or ID.");
    // Opened without the corner close button.
    expect(dialog?.querySelectorAll("[data-slot=dialog-close]")).toHaveLength(
      2
    );
    const insert = [...(dialog?.querySelectorAll("button") ?? [])].find(
      (element) => element.textContent?.trim() === "Insert"
    );
    expect(insert?.disabled).toBeTruthy();
    const input = dialog?.querySelector("input") as HTMLInputElement;
    await fireEvent.input(input, { target: { value: VIDEO_URL } });
    expect(insert?.disabled).toBeFalsy();
    await fireEvent.click(insert as HTMLButtonElement);
    expect(firstNode(editor, "youtube")?.attrs.src).toBe(VIDEO_URL);
    await waitFor(() => {
      expect(document.querySelector("[role=dialog]")).toBeNull();
    });
  });

  it("inserts on Enter and closes", async () => {
    const { container, editor } = await renderEditor("<p></p>");
    await fireEvent.click(button(container, "Embed YouTube video"));
    const input = document.querySelector(
      "[role=dialog] input"
    ) as HTMLInputElement;
    await fireEvent.input(input, { target: { value: "dQw4w9WgXcQ" } });
    await fireEvent.keyDown(input, { key: "Enter" });
    expect(firstNode(editor, "youtube")?.attrs.src).toBe("dQw4w9WgXcQ");
    await waitFor(() => {
      expect(document.querySelector("[role=dialog]")).toBeNull();
    });
  });

  it("is pressed while an embed is selected", async () => {
    const { container, editor } = await renderEditor(YOUTUBE_HTML);
    const trigger = button(container, "Embed YouTube video");
    expect(trigger.getAttribute("aria-pressed")).toBe("false");
    await selectNode(editor, "youtube");
    expect(trigger.getAttribute("aria-pressed")).toBe("true");
  });
});

describe("TwitterEmbed extension", () => {
  afterEach(() => {
    cleanup();
  });

  it("reads tweet ids from URLs and plain ids", () => {
    expect(extractTweetId("https://x.com/user/status/123")).toBe("123");
    expect(extractTweetId("https://twitter.com/user/status/456?s=20")).toBe(
      "456"
    );
    expect(extractTweetId("https://x.com/i/web/status/789")).toBe("789");
    expect(extractTweetId(" 42 ")).toBe("42");
    expect(extractTweetId("https://example.com")).toBeNull();
  });

  it("round-trips through its markdown spec", () => {
    const { parse, render: renderMarkdown } = markdownSpec(TwitterEmbed);
    const markdown = renderMarkdown({
      align: "center",
      height: 400,
      tweetId: "20",
      width: 550,
    });
    expect(parse(markdown)).toStrictEqual({
      align: "center",
      height: 400,
      tweetId: "20",
      width: 550,
    });
  });

  it("defaults to 550 × 400 and renders data attributes", async () => {
    const { editor } = await renderEditor(TWEET_HTML);
    expect(firstNode(editor, "twitter")?.attrs).toStrictEqual({
      align: "center",
      height: 400,
      tweetId: "20",
      width: 550,
    });
    expect(editor.getHTML()).toContain('data-tweet-id="20"');
  });

  it("turns a typed tweet URL into an embed", async () => {
    const { editor } = await renderEditor("<p></p>");
    await act(() => {
      editor.commands.focus("end");
      typeText(editor, "https://x.com/jack/status/20");
    });
    expect(firstNode(editor, "twitter")?.attrs.tweetId).toBe("20");
  });
});

describe("Twitter node view", () => {
  type CreateTweet = (id: string, container: HTMLElement) => Promise<unknown>;
  let createTweet: ReturnType<typeof vi.fn<CreateTweet>>;

  beforeEach(() => {
    createTweet = vi.fn<CreateTweet>((id, container) => {
      const tweet = document.createElement("blockquote");
      tweet.className = "test-tweet";
      tweet.textContent = `tweet ${id}`;
      container.append(tweet);
      return Promise.resolve(tweet);
    });
    window.twttr = { widgets: { createTweet } };
  });

  afterEach(() => {
    cleanup();
    delete window.twttr;
  });

  it("renders the tweet with X's widgets script", async () => {
    const { container } = await renderEditor(TWEET_HTML);
    await waitFor(() => {
      expect(container.querySelector(".test-tweet")?.textContent).toBe(
        "tweet 20"
      );
    });
    await waitFor(() => {
      expect(container.querySelector(".rte-embed-loading")).toBeNull();
    });
    expect(createTweet).toHaveBeenCalledOnce();
    const embed = container.querySelector<HTMLElement>(".rte-embed");
    expect(embed?.style.width).toBe("550px");
    expect(embed?.style.minWidth).toBe("300px");
  });

  it("shows an error with a retry button when the tweet fails", async () => {
    createTweet.mockResolvedValueOnce(null);
    const { container } = await renderEditor(TWEET_HTML);
    await waitFor(() => {
      expect(container.querySelector(".rte-embed-error")).not.toBeNull();
    });
    expect(container.querySelector(".rte-embed-error")?.textContent).toContain(
      "Couldn't load this tweet."
    );
    await fireEvent.click(button(container, "Retry"));
    await waitFor(() => {
      expect(container.querySelector(".test-tweet")).not.toBeNull();
      expect(container.querySelector(".rte-embed-loading")).toBeNull();
    });
    expect(container.querySelector(".rte-embed-error")).toBeNull();
    expect(createTweet).toHaveBeenCalledTimes(2);
  });

  it("does not re-render the tweet when it is resized", async () => {
    const { container, editor } = await renderEditor(TWEET_HTML);
    await waitFor(() => {
      expect(container.querySelector(".test-tweet")).not.toBeNull();
    });
    const node = firstNode(editor, "twitter");
    await act(() => {
      editor.commands.command(({ tr }) => {
        tr.setNodeMarkup(node?.pos ?? 0, undefined, {
          ...node?.attrs,
          width: 600,
        });
        return true;
      });
    });
    await tick();
    expect(
      container.querySelector<HTMLElement>(".rte-embed")?.style.width
    ).toBe("600px");
    expect(createTweet).toHaveBeenCalledOnce();
  });

  it("has no URL editing or watch link, and does not lock the aspect ratio", async () => {
    mockLayout();
    const { container, editor } = await renderEditor(TWEET_HTML);
    await selectNode(editor, "twitter");
    expect(container.querySelector('[aria-label="Edit URL"]')).toBeNull();
    expect(
      container.querySelector('[aria-label="Open video in YouTube"]')
    ).toBeNull();
    const handle = container.querySelector<HTMLElement>(
      ".rte-resize-handle--right"
    );
    await fireEvent.mouseDown(handle as HTMLElement, {
      clientX: 0,
      clientY: 0,
    });
    await fireEvent.mouseMove(document, { clientX: 50, clientY: 0 });
    await fireEvent.mouseUp(document);
    expect(firstNode(editor, "twitter")?.attrs).toMatchObject({
      height: 400,
      width: 600,
    });
    vi.restoreAllMocks();
  });
});

describe("RichTextEditor.TwitterEmbed", () => {
  beforeEach(() => {
    window.twttr = {
      widgets: {
        createTweet: () => Promise.resolve(document.createElement("div")),
      },
    };
  });

  afterEach(() => {
    cleanup();
    delete window.twttr;
  });

  it("flags an invalid URL once the input is touched", async () => {
    const { container } = await renderEditor("<p></p>");
    await fireEvent.click(button(container, "Embed Tweet"));
    const dialog = document.querySelector<HTMLElement>("[role=dialog]");
    // The corner close button is shown.
    expect(
      dialog?.querySelector("[data-slot=dialog-close].absolute")
    ).not.toBeNull();
    const input = dialog?.querySelector("input") as HTMLInputElement;
    await fireEvent.input(input, { target: { value: "not a tweet" } });
    expect(dialog?.querySelector("[role=alert]")).toBeNull();
    await fireEvent.blur(input);
    expect(dialog?.querySelector("[role=alert]")?.textContent).toContain(
      "That doesn't look like a valid tweet URL or ID."
    );
    expect(input.getAttribute("aria-invalid")).toBe("true");
    // Typing again clears the error until the next blur.
    await fireEvent.input(input, { target: { value: "not a tweet!" } });
    expect(dialog?.querySelector("[role=alert]")).toBeNull();
  });

  it("keeps the dialog open when inserting an invalid URL", async () => {
    const { container, editor } = await renderEditor("<p></p>");
    await fireEvent.click(button(container, "Embed Tweet"));
    const dialog = document.querySelector<HTMLElement>("[role=dialog]");
    const input = dialog?.querySelector("input") as HTMLInputElement;
    await fireEvent.input(input, { target: { value: "nope" } });
    await fireEvent.click(button(dialog as HTMLElement, "Insert"));
    expect(document.querySelector("[role=dialog]")).not.toBeNull();
    expect(dialog?.querySelector("[role=alert]")).not.toBeNull();
    expect(firstNode(editor, "twitter")).toBeNull();
  });

  it("inserts a tweet from its URL and resets on close", async () => {
    const { container, editor } = await renderEditor("<p></p>");
    await fireEvent.click(button(container, "Embed Tweet"));
    let input = document.querySelector(
      "[role=dialog] input"
    ) as HTMLInputElement;
    await fireEvent.input(input, {
      target: { value: "https://x.com/jack/status/20" },
    });
    await fireEvent.keyDown(input, { key: "Enter" });
    expect(firstNode(editor, "twitter")?.attrs.tweetId).toBe("20");
    await waitFor(() => {
      expect(document.querySelector("[role=dialog]")).toBeNull();
    });
    await fireEvent.click(button(container, "Embed Tweet"));
    input = document.querySelector("[role=dialog] input") as HTMLInputElement;
    expect(input.value).toBe("");
  });
});
