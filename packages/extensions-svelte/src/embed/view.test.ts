import { cleanup, fireEvent, render, waitFor } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Embed, embedSlashCommandItem } from ".";
import Harness from "./__tests__/harness.svelte";
import EmbedToolbar from "./toolbar.svelte";

const setup = async (
  content: string,
  { editable = true, embed = true, toolbar = false } = {}
) => {
  let editor: Editor | undefined;
  let created = false;
  render(Harness, {
    content,
    editable,
    extensions: [
      StarterKit.configure({ trailingNode: false }),
      ...(embed ? [Embed] : []),
    ],
    onEditor: (instance: Editor) => {
      editor = instance;
      instance.on("create", () => {
        created = true;
      });
    },
    toolbar: toolbar ? EmbedToolbar : undefined,
  });
  // The first render is read-only, before the view is mounted.
  await waitFor(() => expect(created).toBeTruthy());
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  return editor;
};

const PLACEHOLDER = '<div data-type="embed" data-node="youtube"></div>';
const embedHtml = (kind: string, uri: string, attrs = "") =>
  `<div data-type="embed" data-node="${kind}" data-uri="${uri}"${attrs}></div>`;
const VIDEO = embedHtml("video", "https://example.com/a.mp4");

const find = <T extends HTMLElement = HTMLElement>(selector: string) => {
  const element = document.body.querySelector<T>(selector);
  if (!element) {
    throw new Error(`no ${selector}`);
  }
  return element;
};

const maybe = (selector: string) => document.body.querySelector(selector);

const byText = (selector: string, text: string) => {
  const found = [...document.body.querySelectorAll<HTMLElement>(selector)].find(
    (element) => element.textContent?.trim() === text
  );
  if (!found) {
    throw new Error(`no ${selector} "${text}"`);
  }
  return found;
};

const attrsOf = (editor: Editor, index = 0) =>
  editor.getJSON().content?.[index]?.attrs;

const openForm = async () => {
  await fireEvent.click(find(".ext-embed-trigger"));
  return find<HTMLInputElement>(".ext-embed-input");
};

const submit = async (url: string) => {
  await fireEvent.input(find(".ext-embed-input"), { target: { value: url } });
  await fireEvent.submit(find(".ext-embed-form"));
};

const select = async (editor: Editor) => {
  editor.commands.setNodeSelection(0);
  await waitFor(() => find(".ext-embed-actions"));
};

const expectNoSlots = () => {
  for (const element of document.querySelectorAll("[class]")) {
    expect(element.getAttribute("class")).not.toMatch(/(^|\s)ec-/);
  }
};

describe("embed placeholder", () => {
  afterEach(cleanup);

  it("renders a trigger for the media kind", async () => {
    await setup(embedHtml("audio", ""));
    const wrapper = find("[data-node-view-wrapper].ext-embed-placeholder");
    expect(wrapper.dataset.type).toBe("embed");
    expect(wrapper.dataset.node).toBe("audio");
    expect(Object.hasOwn(wrapper.dataset, "uri")).toBeFalsy();
    const trigger = find(".ext-embed-trigger");
    expect(trigger.getAttribute("aria-label")).toBe("Add audio");
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.textContent).toContain("Paste a link to embed it");
    expectNoSlots();
  });

  it("opens the form with the URL input focused", async () => {
    await setup(PLACEHOLDER);
    find(".ext-embed-trigger").focus();
    const input = await openForm();
    expect(document.activeElement).toBe(input);
    expect(
      [...document.querySelectorAll(".ext-embed-kind")].map((item) => [
        item.textContent?.trim(),
        item.getAttribute("aria-pressed"),
      ])
    ).toStrictEqual([
      ["Audio", "false"],
      ["Image", "false"],
      ["Video", "false"],
      ["YouTube", "true"],
    ]);
    expectNoSlots();
  });

  it("saves the chosen kind and keeps the form open", async () => {
    const editor = await setup(PLACEHOLDER);
    await openForm();
    await fireEvent.click(byText(".ext-embed-kind", "Image"));
    expect(attrsOf(editor)?.node).toBe("image");
    expect(find(".ext-embed-trigger").getAttribute("aria-label")).toBe(
      "Add an image"
    );
    expect(
      byText(".ext-embed-kind", "Image").getAttribute("aria-pressed")
    ).toBe("true");
  });

  it.each([
    ["https://youtu.be/dQw4w9WgXcQ", "youtube", "iframe"],
    ["https://example.com/a.mp4", "video", "video"],
    ["https://example.com/a.mp3", "audio", "audio"],
    ["https://example.com/a.png", "image", "img"],
  ])("embeds %s as %s", async (url, kind, tag) => {
    const editor = await setup(PLACEHOLDER);
    await openForm();
    await submit(url);
    expect(attrsOf(editor)).toMatchObject({ node: kind, uri: url });
    expect(maybe(".ext-embed-form")).toBeNull();
    expect(maybe(".ext-embed-placeholder")).toBeNull();
    expect(find(`.ext-embed ${tag}.ext-embed-media`).getAttribute("src")).toBe(
      kind === "youtube"
        ? "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
        : url
    );
    expectNoSlots();
  });

  it("uses the chosen kind when the link does not tell", async () => {
    const editor = await setup(PLACEHOLDER);
    await openForm();
    await fireEvent.click(byText(".ext-embed-kind", "Video"));
    await submit("https://example.com/stream");
    expect(attrsOf(editor)?.node).toBe("video");
  });

  it("shows an error for an invalid URL until it is edited", async () => {
    const editor = await setup(PLACEHOLDER);
    const input = await openForm();
    await submit("ftp://example.com/a.png");
    expect(find(".ext-embed-error").textContent).toBe("Enter a valid link");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(attrsOf(editor)?.uri).toBeNull();

    await fireEvent.input(input, { target: { value: "https://a.example" } });
    expect(maybe(".ext-embed-error")).toBeNull();
    expect(input.hasAttribute("aria-invalid")).toBeFalsy();

    await submit("https://example.com/page");
    expect(find(".ext-embed-error").textContent).toBe(
      "Enter a YouTube video link"
    );
    await fireEvent.click(byText(".ext-embed-kind", "Audio"));
    expect(maybe(".ext-embed-error")).toBeNull();
  });

  it("closes on Escape and returns the focus to the trigger", async () => {
    await setup(PLACEHOLDER);
    const input = await openForm();
    await fireEvent.keyDown(input, { key: "Escape" });
    expect(maybe(".ext-embed-form")).toBeNull();
    expect(document.activeElement).toBe(find(".ext-embed-trigger"));
  });

  it("renders nothing when read-only", async () => {
    const editor = await setup(PLACEHOLDER, { editable: false });
    expect(maybe(".ext-embed-placeholder")).toBeNull();
    editor.setEditable(true);
    await tick();
    expect(maybe(".ext-embed-placeholder")).not.toBeNull();
  });
});

describe("embed block", () => {
  beforeEach(() => {
    // happy-dom has no layout.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("shows the actions only while selected", async () => {
    const editor = await setup(`${VIDEO}<p>after</p>`);
    editor.commands.setTextSelection(3);
    await waitFor(() => expect(maybe(".ext-embed-actions")).toBeNull());
    expect(
      find(".ext-embed-media").classList.contains("pointer-events-none")
    ).toBeTruthy();
    await select(editor);
    expect(find(".ext-embed-actions").parentElement).toBe(document.body);
    expect(maybe(".ext-embed-frame--selected")).not.toBeNull();
    expect(
      find(".ext-embed-media").classList.contains("pointer-events-none")
    ).toBeFalsy();
    expectNoSlots();
    editor.commands.setTextSelection(3);
    await waitFor(() => expect(maybe(".ext-embed-actions")).toBeNull());
  });

  it("aligns the embed", async () => {
    const editor = await setup(VIDEO);
    await select(editor);
    const left = find('.ext-embed-actions [aria-label="Align left"]');
    expect(left.getAttribute("aria-pressed")).toBe("false");
    await fireEvent.click(left);
    expect(attrsOf(editor)?.align).toBe("left");
    expect(find(".ext-embed").classList.contains("mr-auto")).toBeTruthy();
    expect(
      find('.ext-embed-actions [aria-label="Align left"]').getAttribute(
        "aria-pressed"
      )
    ).toBe("true");
  });

  it.each([
    // Centered embeds grow on both sides, so they change twice as fast.
    ["center", 1, 50, 500],
    ["left", 1, 50, 450],
    ["right", 0, -50, 450],
    ["left", 1, -390, 200],
    ["left", 1, 500, "100%"],
  ])(
    "resizes a %s aligned embed from handle %i by %i",
    async (align, handle, distance, width) => {
      const editor = await setup(
        embedHtml(
          "video",
          "https://example.com/a.mp4",
          ` data-align="${align}" data-width="400"`
        )
      );
      const target = document.querySelectorAll<HTMLElement>(
        ".ext-embed-resize"
      )[handle] as HTMLElement;
      const capture = vi.spyOn(target, "setPointerCapture").mockReturnValue();
      const release = vi
        .spyOn(target, "releasePointerCapture")
        .mockReturnValue();
      await fireEvent.pointerDown(target, { clientX: 100, pointerId: 1 });
      expect(maybe(".ext-embed-resize--active")).not.toBeNull();
      await fireEvent.pointerMove(target, {
        clientX: 100 + distance,
        pointerId: 1,
      });
      expect(find(".ext-embed").style.width).toBe(
        width === "100%" ? "600px" : `${width}px`
      );
      expect(attrsOf(editor)?.width).toBe(400);
      await fireEvent.pointerUp(target, { pointerId: 1 });
      expect(attrsOf(editor)?.width).toBe(width);
      expect(capture).toHaveBeenCalledWith(1);
      expect(release).toHaveBeenCalledWith(1);
      expect(maybe(".ext-embed-resize--active")).toBeNull();
    }
  );

  it("replaces the link", async () => {
    const editor = await setup(VIDEO);
    await select(editor);
    await fireEvent.click(find('[aria-label="Replace link"]'));
    const input = find<HTMLInputElement>(".ext-embed-input");
    expect(input.value).toBe("https://example.com/a.mp4");
    expect(document.activeElement).toBe(input);
    await submit("https://example.com/b.png");
    expect(attrsOf(editor)).toMatchObject({
      node: "image",
      uri: "https://example.com/b.png",
    });
    expect(maybe(".ext-embed-form")).toBeNull();
    expect(maybe("img.ext-embed-media")).not.toBeNull();
  });

  it("duplicates, resets the width and deletes from the menu", async () => {
    const editor = await setup(
      embedHtml("video", "https://example.com/a.mp4", ' data-width="320"')
    );
    expect(find(".ext-embed").style.width).toBe("320px");
    await select(editor);
    await fireEvent.click(find('[aria-label="Embed options"]'));
    await fireEvent.click(byText("[role=menuitem]", "Full width"));
    expect(attrsOf(editor)?.width).toBe("100%");
    expect(maybe("[role=menu]")).toBeNull();

    await select(editor);
    await fireEvent.click(find('[aria-label="Embed options"]'));
    await fireEvent.click(byText("[role=menuitem]", "Duplicate"));
    expect(editor.getJSON().content).toHaveLength(2);
    expect(attrsOf(editor, 1)).toStrictEqual(attrsOf(editor, 0));

    await select(editor);
    await fireEvent.click(find('[aria-label="Embed options"]'));
    await fireEvent.click(byText("[role=menuitem]", "Delete embed"));
    expect(editor.getJSON().content).toHaveLength(1);
  });

  it("plays but cannot be changed when read-only", async () => {
    const editor = await setup(VIDEO, { editable: false });
    expect(maybe(".ext-embed-resize")).toBeNull();
    expect(
      find(".ext-embed-media").classList.contains("pointer-events-none")
    ).toBeFalsy();
    editor.commands.setNodeSelection(0);
    await tick();
    expect(maybe(".ext-embed-actions")).toBeNull();
  });
});

describe("embed insertion", () => {
  afterEach(cleanup);

  it("inserts a placeholder from the slash command", async () => {
    const editor = await setup("<p>/embed</p>");
    embedSlashCommandItem.command({ editor, range: { from: 1, to: 7 } });
    await tick();
    expect(editor.getText()).not.toContain("/embed");
    expect(maybe(".ext-embed-placeholder")).not.toBeNull();
  });

  it("inserts a placeholder from the toolbar button", async () => {
    const editor = await setup("<p>Text</p>", { toolbar: true });
    const button = find<HTMLButtonElement>('button[aria-label="Embed"]');
    expect(button.disabled).toBeFalsy();
    await fireEvent.click(button);
    expect(
      editor.getJSON().content?.find((node) => node.type === "embed")?.attrs
    ).toMatchObject({ node: "youtube", uri: null });
    editor.setEditable(false);
    await tick();
    expect(button.disabled).toBeTruthy();
  });

  it("disables the toolbar button without the extension", async () => {
    await setup("<p>Text</p>", { embed: false, toolbar: true });
    expect(
      find<HTMLButtonElement>('button[aria-label="Embed"]').disabled
    ).toBeTruthy();
  });
});
