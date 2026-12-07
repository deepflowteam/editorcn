import { cleanup, fireEvent, render } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { tick } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";

import ToolbarHarness from "./__tests__/toolbar-harness.svelte";

// Preset slot tokens: the preprocessor must have replaced every one.
const slotToken = /(?<![\w-])ec-[a-z0-9]/;

const expectNoSlots = () => {
  const tokens = [...document.querySelectorAll<HTMLElement>("[class]")].flatMap(
    (element) => (element.getAttribute("class") ?? "").split(/\s+/)
  );
  expect(tokens.filter((token) => slotToken.test(token))).toStrictEqual([]);
};

const MARKDOWN = "# Title\n\nSome **bold**";

const setup = async (props: Record<string, unknown> = {}) => {
  let editor: Editor | undefined;
  render(ToolbarHarness, {
    onEditor: (instance: Editor) => {
      editor = instance;
    },
    ...props,
  });
  await tick();
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  const trigger = document.body.querySelector<HTMLButtonElement>(
    'button[aria-label="Markdown"]'
  ) as HTMLButtonElement;
  return { editor, trigger };
};

const menu = () =>
  document.body.querySelector<HTMLElement>('[data-ext-floating] [role="menu"]');

const item = (text: string) =>
  [...(menu()?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])].find(
    (element) => element.textContent?.trim() === text
  ) as HTMLElement;

describe("MarkdownToolbar", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("opens a menu with import, export and copy", async () => {
    const { trigger } = await setup();
    expect(trigger.disabled).toBeFalsy();
    expect(trigger.classList.contains("custom-trigger")).toBeTruthy();
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");

    await fireEvent.click(trigger);
    const content = menu();
    expect(content?.classList.contains("ext-popover-content")).toBeTruthy();
    expect(content?.style.minWidth).toBe("11rem");
    const items = [...(content?.querySelectorAll("[role=menuitem]") ?? [])];
    expect(items.map((element) => element.textContent?.trim())).toStrictEqual([
      "Import Markdown",
      "Export Markdown",
      "Copy as MD",
    ]);
    for (const element of items) {
      expect(element.querySelector("svg")).not.toBeNull();
    }
    expectNoSlots();
  });

  it("copies the document as markdown and closes", async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(() =>
      Promise.resolve()
    );
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const { trigger } = await setup();
    await fireEvent.click(trigger);
    await fireEvent.click(item("Copy as MD"));
    expect(writeText).toHaveBeenCalledWith(MARKDOWN);
    expect(menu()).toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("downloads the document with the given filename", async () => {
    const createObjectURL = vi.fn<(blob: Blob | MediaSource) => string>(
      () => "blob:markdown"
    );
    const revokeObjectURL = vi.fn<(url: string) => void>();
    vi.spyOn(URL, "createObjectURL").mockImplementation(createObjectURL);
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(revokeObjectURL);
    const clicks: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      function click(this: HTMLAnchorElement) {
        clicks.push(this);
      }
    );

    const { trigger } = await setup({ filename: "notes.md" });
    await fireEvent.click(trigger);
    await fireEvent.click(item("Export Markdown"));

    expect(clicks[0]?.download).toBe("notes.md");
    expect(clicks[0]?.href).toBe("blob:markdown");
    const blob = createObjectURL.mock.calls[0]?.[0] as Blob;
    await expect(blob.text()).resolves.toBe(MARKDOWN);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:markdown");
  });

  it("imports a markdown file into the editor", async () => {
    const inputs: HTMLInputElement[] = [];
    vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(
      function click(this: HTMLInputElement) {
        inputs.push(this);
      }
    );
    const { editor, trigger } = await setup();
    await fireEvent.click(trigger);
    await fireEvent.click(item("Import Markdown"));

    const input = inputs[0] as HTMLInputElement;
    expect(input.type).toBe("file");
    expect(input.accept).toBe(".md,.markdown,text/markdown,text/plain");
    const file = new File(["## Imported\n\n- one"], "a.md");
    Object.defineProperty(input, "files", { value: [file] });
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(() =>
      expect(editor.getHTML()).toMatch(
        /^<h2>Imported<\/h2><ul><li><p>one<\/p><\/li><\/ul>/
      )
    );
  });

  it("is disabled without the Markdown extension", async () => {
    const { trigger } = await setup({ markdown: false });
    expect(trigger.disabled).toBeTruthy();
  });
});
