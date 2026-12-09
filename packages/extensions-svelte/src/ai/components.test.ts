import { cleanup, fireEvent, render } from "@testing-library/svelte";
import type { AnyExtension, Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { tick } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";

import Harness from "./__tests__/harness.svelte";
import { Ai, getAiState } from "./index";
import type { AiTransport } from "./types";

// Preset slot tokens: the preprocessor must have replaced every one.
const slotToken = /(?<![\w-])ec-[a-z0-9]/;

// Streams "Part", then hangs like a slow request.
const partThenHang = async function* partThenHang() {
  yield "Part";
  await Promise.withResolvers<never>().promise;
};

const setup = async ({
  content = "<p>Hello world</p>",
  extensions,
  transport = () => "Better text",
}: {
  content?: string;
  extensions?: AnyExtension[];
  transport?: AiTransport;
} = {}) => {
  let editor: Editor | undefined;
  const result = render(Harness, {
    content,
    extensions: extensions ?? [
      StarterKit.configure({ trailingNode: false }),
      Ai.configure({ transport }),
    ],
    onEditor: (instance: Editor) => {
      editor = instance;
    },
  });
  await tick();
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  return { ...result, editor };
};

const menu = () =>
  document.body.querySelector<HTMLElement>('[role="dialog"].ext-ai-menu');

const items = () => [
  ...(menu()?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
];

const labelsOf = () =>
  items().map((item) => item.querySelector("span")?.textContent);

const item = (label: string) => {
  const found = items().find(
    (entry) => entry.querySelector("span")?.textContent === label
  );
  if (!found) {
    throw new Error(`no item "${label}" in ${labelsOf().join(", ")}`);
  }
  return found;
};

const selectAll = (editor: Editor, text: string) => {
  let found = { from: 0, to: 0 };
  editor.state.doc.descendants((node, pos) => {
    const index = node.isText ? (node.text ?? "").indexOf(text) : -1;
    if (index !== -1 && found.to === 0) {
      found = { from: pos + index, to: pos + index + text.length };
    }
  });
  editor.commands.setTextSelection(found);
};

const settle = (editor: Editor) =>
  vi.waitFor(() => {
    expect(["done", "error"]).toContain(getAiState(editor).status);
  });

describe("ai components", () => {
  afterEach(() => {
    cleanup();
  });

  it("hides the toolbar and bubble buttons' actions without the extension", async () => {
    const { container } = await setup({ extensions: [StarterKit] });
    expect(
      container.querySelector<HTMLButtonElement>(".ai-toolbar")?.disabled
    ).toBeTruthy();
    expect(container.querySelector(".ai-bubble")).toBeNull();
  });

  it("opens the menu from the toolbar with the insert presets", async () => {
    const { container, editor } = await setup();
    editor.commands.setTextSelection(6);
    const button = container.querySelector<HTMLButtonElement>(".ai-toolbar");
    expect(button?.disabled).toBeFalsy();
    expect(button?.getAttribute("aria-label")).toBe("Ask AI");
    await fireEvent.click(button as HTMLButtonElement);
    await tick();
    expect(menu()?.parentElement).toBe(document.body);
    expect(menu()?.getAttribute("aria-label")).toBe("Ask AI");
    expect(labelsOf()).toStrictEqual([
      "Write a prompt…",
      "Continue writing",
      "Summarize",
      "Find action items",
    ]);
    expect(
      [...(menu()?.querySelectorAll("[class]") ?? [])]
        .flatMap((element) => (element.getAttribute("class") ?? "").split(" "))
        .filter((token) => slotToken.test(token))
    ).toStrictEqual([]);
  });

  it("rewrites a selection from the bubble button and accepts it", async () => {
    const { container, editor } = await setup();
    selectAll(editor, "world");
    await fireEvent.click(container.querySelector(".ai-bubble") as Element);
    await tick();
    expect(labelsOf()).toContain("Improve writing");
    await fireEvent.click(item("Improve writing"));
    await settle(editor);
    await tick();
    expect(getAiState(editor).request?.task).toBe("improve");
    expect(labelsOf()).toStrictEqual([
      "Accept",
      "Discard",
      "Try again",
      "Write a prompt…",
    ]);
    await fireEvent.click(item("Accept"));
    await tick();
    expect(editor.getHTML()).toBe("<p>Hello Better text</p>");
    expect(menu()).toBeNull();
    editor.commands.undo();
    expect(editor.getHTML()).toBe("<p>Hello world</p>");
  });

  it("discards a reply and closes", async () => {
    const { editor } = await setup();
    selectAll(editor, "world");
    editor.commands.aiOpen();
    await tick();
    await fireEvent.click(item("Make shorter"));
    await settle(editor);
    await tick();
    await fireEvent.click(item("Discard"));
    await tick();
    expect(getAiState(editor).open).toBeFalsy();
    expect(menu()).toBeNull();
    expect(editor.getHTML()).toBe("<p>Hello world</p>");
  });

  it("types a prompt, sends it with Enter and closes with Escape", async () => {
    const transport = vi.fn<AiTransport>(() => "Reply");
    const { editor } = await setup({ transport });
    editor.commands.setTextSelection(6);
    editor.commands.aiOpen();
    await tick();
    const dialog = menu() as HTMLElement;
    await fireEvent.keyDown(dialog, { key: "T" });
    await tick();
    const input = dialog.querySelector<HTMLInputElement>(".ext-ai-input");
    expect(input?.value).toBe("T");
    expect(items()).toStrictEqual([]);
    await fireEvent.input(input as HTMLInputElement, {
      target: { value: "Translate" },
    });
    await fireEvent.keyDown(dialog, { key: "Enter" });
    await settle(editor);
    expect(transport.mock.calls[0]?.[0].prompt).toBe("Translate");
    await tick();
    await fireEvent.keyDown(dialog, { key: "Escape" });
    await tick();
    expect(menu()).toBeNull();
    expect(getAiState(editor).status).toBe("idle");
  });

  it("moves the active item with the arrow keys and runs it with Enter", async () => {
    const transport = vi.fn<AiTransport>(() => "More");
    const { editor } = await setup({ transport });
    editor.commands.setTextSelection(6);
    editor.commands.aiOpen();
    await tick();
    const dialog = menu() as HTMLElement;
    await fireEvent.keyDown(dialog, { key: "ArrowDown" });
    await fireEvent.keyDown(dialog, { key: "Enter" });
    await settle(editor);
    expect(transport.mock.calls[0]?.[0].task).toBe("continue");
  });

  it("closes on a pointerdown outside before anything was sent", async () => {
    const { editor } = await setup();
    editor.commands.aiOpen();
    await tick();
    expect(menu()).not.toBeNull();
    await fireEvent.pointerDown(document.body);
    await tick();
    expect(menu()).toBeNull();
  });

  it("offers Stop while streaming and keeps the partial text", async () => {
    const { editor } = await setup({ transport: () => partThenHang() });
    editor.commands.setTextSelection(6);
    editor.commands.aiSubmit({ prompt: "Go" });
    await vi.waitFor(() => expect(getAiState(editor).text).toBe("Part"));
    await tick();
    const stop = [...(menu()?.querySelectorAll("button") ?? [])].find(
      (button) => button.textContent?.trim() === "Stop"
    );
    expect(
      menu()?.querySelector<HTMLInputElement>(".ext-ai-input")
    ).toHaveProperty("placeholder", "AI is writing…");
    await fireEvent.click(stop as HTMLButtonElement);
    await tick();
    expect(getAiState(editor).status).toBe("done");
    expect(labelsOf()).toContain("Accept");
  });
});
