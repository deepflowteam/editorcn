import { cleanup, fireEvent, render } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { tick } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ImagePlaceholder, ResizableImage } from ".";
import type { ImagePlaceholderOptions } from ".";
import Harness from "./__tests__/harness.svelte";
import { imagePlaceholderSlashCommandItem } from "./slash-command-item";
import ImagePlaceholderToolbar from "./toolbar.svelte";

const setup = async (
  content: string,
  {
    editable = true,
    options = {},
    placeholder = true,
    toolbar = false,
  }: {
    editable?: boolean;
    options?: Partial<ImagePlaceholderOptions>;
    placeholder?: boolean;
    toolbar?: boolean;
  } = {}
) => {
  let editor: Editor | undefined;
  const result = render(Harness, {
    content,
    editable,
    extensions: [
      StarterKit.configure({ trailingNode: false }),
      ResizableImage,
      ...(placeholder ? [ImagePlaceholder.configure(options)] : []),
    ],
    onEditor: (instance: Editor) => {
      editor = instance;
    },
    toolbar: toolbar ? ImagePlaceholderToolbar : undefined,
  });
  await tick();
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  return { container: result.container, editor };
};

const dom = (editor: Editor) => editor.view.dom as HTMLElement;

const expectNoSlots = (root: Element) => {
  for (const element of root.querySelectorAll("[class]")) {
    expect(element.getAttribute("class")).not.toMatch(/(^|\s)ec-/);
  }
};

const byText = <T extends HTMLElement>(
  root: ParentNode,
  selector: string,
  text: string
) => {
  const found = [...root.querySelectorAll<T>(selector)].find(
    (item) => item.textContent?.trim() === text
  );
  if (!found) {
    throw new Error(`no ${selector} "${text}"`);
  }
  return found;
};

const byLabel = (root: ParentNode, label: string) => {
  const found = root.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`
  );
  if (!found) {
    throw new Error(`no button "${label}"`);
  }
  return found;
};

const openPopover = async (editor: Editor) => {
  byLabel(dom(editor), "Add an image").click();
  await tick();
  const popover = document.body.querySelector<HTMLElement>(
    ".ext-image-placeholder-popover"
  );
  if (!popover) {
    throw new Error("no popover");
  }
  return popover;
};

const drop = async (target: Element, files: File[]) => {
  const event = new Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "dataTransfer", { value: { files } });
  target.dispatchEvent(event);
  await tick();
};

const nodes = (editor: Editor) =>
  (editor.getJSON().content ?? []).map((node) => node.type);

const findPos = (editor: Editor, type: string) => {
  const { doc } = editor.state;
  let offset = 0;
  for (let index = 0; index < doc.childCount; index += 1) {
    const child = doc.child(index);
    if (child.type.name === type) {
      return offset;
    }
    offset += child.nodeSize;
  }
  return -1;
};

describe("image placeholder node view", () => {
  afterEach(cleanup);

  it("inserts a placeholder from the slash command", async () => {
    const { editor } = await setup("<p>/image</p>");
    imagePlaceholderSlashCommandItem.command({
      editor,
      range: { from: 1, to: 7 },
    });
    await tick();
    expect(nodes(editor)).toContain("imagePlaceholder");
  });

  it("renders the placeholder trigger", async () => {
    const { editor } = await setup('<div data-type="imagePlaceholder"></div>');
    const wrapper = dom(editor).querySelector(
      ".node-imagePlaceholder > [data-node-view-wrapper].ext-image-placeholder"
    );
    expect(wrapper).not.toBeNull();
    const trigger = byLabel(dom(editor), "Add an image");
    expect(
      trigger.classList.contains("ext-image-placeholder-trigger")
    ).toBeTruthy();
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.querySelector("svg")).not.toBeNull();
    expectNoSlots(dom(editor));
  });

  it("opens the upload tab with a file input", async () => {
    const { editor } = await setup('<div data-type="imagePlaceholder"></div>');
    const popover = await openPopover(editor);
    expect(
      byLabel(dom(editor), "Add an image").getAttribute("aria-expanded")
    ).toBe("true");
    const input = popover.querySelector<HTMLInputElement>("input[type=file]");
    expect(input?.accept).toBe("image/*");
    expect(input?.multiple).toBeTruthy();
    const label = popover.querySelector("label.ext-image-upload-label");
    expect(label?.getAttribute("for")).toBe(input?.id);
    expect(label?.textContent).toContain("Drag & drop or click to upload");
    expectNoSlots(popover);
  });

  it("embeds an image by URL", async () => {
    const onEmbed = vi.fn<(url: string, editor: Editor) => void>();
    const { editor } = await setup('<div data-type="imagePlaceholder"></div>', {
      options: { onEmbed },
    });
    const popover = await openPopover(editor);
    byText(popover, "[role=tab]", "Embed link").click();
    await tick();
    expect(popover.querySelector("input[type=file]")).toBeNull();
    const input = popover.querySelector<HTMLInputElement>("input.ext-input");
    const form = popover.querySelector("form.ext-image-embed");
    if (!input || !form) {
      throw new Error("no embed form");
    }
    expect(input.placeholder).toBe("Paste the image link...");

    await fireEvent.input(input, { target: { value: "not a url" } });
    await fireEvent.submit(form);
    expect(popover.querySelector(".ext-image-error")?.textContent).toContain(
      "Please enter a valid URL"
    );
    expectNoSlots(popover);

    await fireEvent.input(input, {
      target: { value: "https://example.com/cat.png" },
    });
    expect(popover.querySelector(".ext-image-error")).toBeNull();
    await fireEvent.submit(form);
    expect(editor.getJSON().content?.[0]).toMatchObject({
      attrs: { src: "https://example.com/cat.png", width: "60%" },
      type: "image",
    });
    expect(onEmbed).toHaveBeenCalledWith("https://example.com/cat.png", editor);
  });

  it("uploads dropped images and rejects other files", async () => {
    const onDrop = vi.fn<(files: File[], editor: Editor) => void>();
    const onDropRejected = vi.fn<(files: File[], editor: Editor) => void>();
    const { editor } = await setup('<div data-type="imagePlaceholder"></div>', {
      options: {
        allowedMimeTypes: { "image/*": [".png"] },
        maxFiles: 1,
        onDrop,
        onDropRejected,
      },
    });
    const popover = await openPopover(editor);
    expect(
      popover.querySelector<HTMLInputElement>("input[type=file]")?.multiple
    ).toBeFalsy();
    const zone = popover.querySelector(".ext-image-upload-zone");
    if (!zone) {
      throw new Error("no upload zone");
    }

    zone.dispatchEvent(
      new Event("dragenter", { bubbles: true, cancelable: true })
    );
    await tick();
    expect(
      zone.classList.contains("ext-image-upload-zone--dragging")
    ).toBeTruthy();

    const text = new File(["hello"], "notes.txt", { type: "text/plain" });
    await drop(zone, [text]);
    expect(
      zone.classList.contains("ext-image-upload-zone--dragging")
    ).toBeFalsy();
    expect(
      zone.classList.contains("ext-image-upload-zone--reject")
    ).toBeTruthy();
    expect(onDropRejected).toHaveBeenCalledWith([text], editor);
    expect(onDrop).not.toHaveBeenCalled();

    const image = new File(["png"], "cat.png", { type: "image/png" });
    await drop(zone, [image]);
    expect(onDrop).toHaveBeenCalledWith([image], editor);
    await vi.waitFor(() =>
      expect(editor.getJSON().content?.[0]).toMatchObject({
        attrs: { width: "60%" },
        type: "image",
      })
    );
    expect(String(editor.getJSON().content?.[0]?.attrs?.src)).toMatch(
      /^data:image\/png/
    );
  });

  it("uploads files picked with the file input", async () => {
    const onDrop = vi.fn<(files: File[], editor: Editor) => void>();
    const { editor } = await setup('<div data-type="imagePlaceholder"></div>', {
      options: { onDrop },
    });
    const popover = await openPopover(editor);
    const input = popover.querySelector<HTMLInputElement>("input[type=file]");
    if (!input) {
      throw new Error("no file input");
    }
    const image = new File(["png"], "dog.png", { type: "image/png" });
    Object.defineProperty(input, "files", { value: [image] });
    await fireEvent.change(input);
    expect(onDrop).toHaveBeenCalledWith([image], editor);
  });
});

describe("image placeholder toolbar", () => {
  afterEach(cleanup);

  it("inserts a placeholder", async () => {
    const { container, editor } = await setup("<p></p>", { toolbar: true });
    const button = byLabel(container, "Image");
    expect(button.disabled).toBeFalsy();
    expectNoSlots(container);
    button.click();
    await tick();
    expect(nodes(editor)).toContain("imagePlaceholder");
  });

  it("is disabled without the extension", async () => {
    const { container } = await setup("<p></p>", {
      placeholder: false,
      toolbar: true,
    });
    expect(byLabel(container, "Image").disabled).toBeTruthy();
  });
});

describe("resizable image node view", () => {
  afterEach(cleanup);

  const IMAGE = '<img src="https://example.com/a.png" alt="A cat">';

  it("renders the image with its width, alignment and resize handles", async () => {
    const { editor } = await setup(IMAGE);
    const wrapper = dom(editor).querySelector<HTMLElement>(
      ".node-image > [data-node-view-wrapper].ext-image-view"
    );
    expect(wrapper?.classList.contains("ext-image-view--center")).toBeTruthy();
    expect(wrapper?.style.width).toBe("100%");
    const img = wrapper?.querySelector("img.ext-image-view-img");
    expect(img?.getAttribute("src")).toBe("https://example.com/a.png");
    expect(img?.getAttribute("alt")).toBe("A cat");
    expect(wrapper?.querySelectorAll(".ext-image-resize")).toHaveLength(2);
    expectNoSlots(dom(editor));

    editor.commands.updateAttributes("image", { width: 320 });
    await tick();
    expect(
      dom(editor).querySelector<HTMLElement>(".ext-image-view")?.style.width
    ).toBe("320px");
  });

  it("has no resize handles when read-only", async () => {
    const { editor } = await setup(IMAGE, { editable: false });
    expect(dom(editor).querySelector(".ext-image-view")).not.toBeNull();
    expect(dom(editor).querySelector(".ext-image-resize")).toBeNull();
  });

  it("shows the action bar while selected", async () => {
    const { editor } = await setup(`<p>before</p>${IMAGE}`);
    expect(document.body.querySelector(".ext-image-actions")).toBeNull();
    editor.commands.setNodeSelection(findPos(editor, "image"));
    const bar = await vi.waitFor(() => {
      const found =
        document.body.querySelector<HTMLElement>(".ext-image-actions");
      if (!found) {
        throw new Error("no action bar");
      }
      return found;
    });
    expect(bar.parentElement).toBe(document.body);
    expect(bar.style.top).toMatch(/px$/);
    expect(
      dom(editor)
        .querySelector(".ext-image-view")
        ?.classList.contains("ext-image-view--selected")
    ).toBeTruthy();
    expectNoSlots(bar);

    byLabel(bar, "Align right").click();
    await tick();
    expect(editor.getJSON().content?.[1]?.attrs?.align).toBe("right");
    expect(byLabel(bar, "Align right").getAttribute("aria-pressed")).toBe(
      "true"
    );

    byLabel(bar, "Image options").click();
    await tick();
    byText(document.body, "[role=menuitem]", "Duplicate").click();
    await tick();
    expect(nodes(editor)).toStrictEqual(["paragraph", "image", "image"]);

    // The copy takes the node selection, so its own action bar shows.
    expect(editor.state.selection.toJSON()).toStrictEqual({
      anchor: findPos(editor, "image") + 1,
      type: "node",
    });
    await vi.waitFor(() =>
      expect(document.body.querySelector(".ext-image-actions")).not.toBeNull()
    );
    byLabel(document.body, "Image options").click();
    await tick();
    byText(document.body, "[role=menuitem]", "Delete image").click();
    await tick();
    expect(nodes(editor)).toStrictEqual(["paragraph", "image"]);
  });
});
