import { cleanup, fireEvent, render } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import EditorHarness from "./__tests__/editor-harness.svelte";
import { openEmojiPicker } from "./picker-menu";
import EmojiPicker from "./picker.svelte";

// Preset slot tokens: the preprocessor must have replaced every one.
const slotToken = /(?<![\w-])ec-[a-z0-9]/;

const classTokens = () =>
  [...document.querySelectorAll<HTMLElement>("[class]")].flatMap((element) =>
    (element.getAttribute("class") ?? "").split(/\s+/)
  );

const expectNoSlots = () => {
  expect(classTokens().filter((token) => slotToken.test(token))).toStrictEqual(
    []
  );
};

const setup = async (props: Record<string, unknown> = {}) => {
  let editor: Editor | undefined;
  const result = render(EditorHarness, {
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
  return { ...result, editor };
};

const listbox = () =>
  document.body.querySelector<HTMLElement>(
    '[role="listbox"][aria-label="Emoji"]'
  );

const options = () => [
  ...(listbox()?.querySelectorAll<HTMLElement>('[role="option"]') ?? []),
];

const selectedIndex = () =>
  options().findIndex(
    (option) => option.getAttribute("aria-selected") === "true"
  );

const typeQuery = async (editor: Editor, text: string) => {
  editor.commands.focus("end");
  editor.commands.insertContent(text);
  await vi.waitFor(() => expect(options().length).toBeGreaterThan(0));
  await tick();
};

const key = (editor: Editor, name: string) =>
  fireEvent.keyDown(editor.view.dom, { key: name });

const hooks = () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    for (const node of document.body.querySelectorAll("[data-ext-floating]")) {
      node.parentElement?.remove();
    }
  });
};

const renderPicker = () => {
  const onSelect = vi.fn<(emoji: string) => void>();
  const result = render(EmojiPicker, { onSelect });
  const input = result.container.querySelector<HTMLInputElement>(
    'input[type="search"]'
  ) as HTMLInputElement;
  return { ...result, input, onSelect };
};

const dialog = () =>
  document.body.querySelector<HTMLElement>(
    '[role="dialog"][aria-label="Emoji"]'
  );

const trigger = () =>
  document.body.querySelector<HTMLButtonElement>(
    'button[aria-label="Insert emoji"]'
  ) as HTMLButtonElement;

describe("emoji suggestion list", () => {
  hooks();

  it("opens for :query with names and matching shortcodes", async () => {
    const { editor } = await setup();
    await typeQuery(editor, ":rocke");

    const list = listbox();
    expect(list?.classList.contains("ext-emoji-list")).toBeTruthy();
    expect(document.body.contains(list)).toBeTruthy();
    const [first] = options();
    expect(first?.querySelector(".ext-emoji-glyph")?.textContent?.trim()).toBe(
      "🚀"
    );
    expect(first?.querySelector(".ext-emoji-name")?.textContent?.trim()).toBe(
      "Rocket"
    );
    expect(
      first?.querySelector(".ext-emoji-shortcode")?.textContent?.trim()
    ).toBe(":rocket:");
    expect(selectedIndex()).toBe(0);
    expect(editor.view.dom.getAttribute("aria-controls")).toBe(list?.id);
    expect(editor.view.dom.getAttribute("aria-activedescendant")).toBe(
      `${list?.id}-0`
    );
    expectNoSlots();
  });

  it("does not open for a single character", async () => {
    const { editor } = await setup();
    editor.commands.focus("end");
    editor.commands.insertContent(":r");
    await tick();
    await tick();
    await tick();
    expect(options()).toHaveLength(0);
    editor.commands.insertContent("o");
    await vi.waitFor(() => expect(options().length).toBeGreaterThan(0));
  });

  it("moves the selection with the arrow keys and wraps", async () => {
    const { editor } = await setup();
    await typeQuery(editor, ":smile");
    const count = options().length;
    expect(count).toBeGreaterThan(2);

    await key(editor, "ArrowDown");
    await tick();
    expect(selectedIndex()).toBe(1);
    expect(editor.view.dom.getAttribute("aria-activedescendant")).toBe(
      `${listbox()?.id}-1`
    );

    await key(editor, "ArrowUp");
    await key(editor, "ArrowUp");
    await tick();
    expect(selectedIndex()).toBe(count - 1);
  });

  it("inserts the selected emoji on Enter and remembers it", async () => {
    const { editor } = await setup();
    await typeQuery(editor, ":rocket");
    await key(editor, "Enter");
    await tick();

    expect(editor.getText()).toBe("🚀");
    expect(listbox()).toBeNull();
    expect(editor.view.dom.hasAttribute("aria-controls")).toBeFalsy();
    expect(
      JSON.parse(localStorage.getItem("editorcn:emoji-recent") ?? "[]")
    ).toStrictEqual(["🚀"]);
  });

  it("inserts on Tab and on click, with the saved skin tone", async () => {
    localStorage.setItem("editorcn:emoji-tone", "1");
    const { editor } = await setup();
    await typeQuery(editor, ":wave");
    expect(
      options()[0]?.querySelector(".ext-emoji-glyph")?.textContent
    ).toContain("👋🏻");
    await key(editor, "Tab");
    await tick();
    expect(editor.getText()).toBe("👋🏻");

    await typeQuery(editor, " :rocket");
    await fireEvent.mouseEnter(options()[0] as HTMLElement);
    await fireEvent.click(options()[0] as HTMLElement);
    await tick();
    expect(editor.getText()).toBe("👋🏻 🚀");
  });

  it("follows the hovered item", async () => {
    const { editor } = await setup();
    await typeQuery(editor, ":heart");
    await fireEvent.mouseEnter(options()[2] as HTMLElement);
    expect(selectedIndex()).toBe(2);
  });
});

describe("emoji picker", () => {
  hooks();

  it("renders categories, the grid and the idle footer", async () => {
    const { container, input } = renderPicker();
    await tick();
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute("aria-label")).toBe("Search emoji");

    const tabs = [...container.querySelectorAll('[role="tab"]')];
    expect(tabs.map((tab) => tab.getAttribute("aria-label"))).not.toContain(
      "Recent"
    );
    expect(tabs[0]?.getAttribute("aria-selected")).toBe("true");
    expect(
      container
        .querySelector('[data-section="smileys"] h3')
        ?.textContent?.trim()
    ).toBe("Smileys");
    const first = container.querySelector<HTMLElement>("[data-emoji]");
    expect(first?.tabIndex).toBe(0);
    expect(
      container.querySelectorAll("[data-emoji]")[1]?.getAttribute("tabindex")
    ).toBe("-1");
    expect(container.querySelector(".ext-emoji-picker")?.textContent).toContain(
      "Pick an emoji"
    );
    expectNoSlots();
  });

  it("searches and picks the first result on Enter", async () => {
    const { container, input, onSelect } = renderPicker();
    await fireEvent.input(input, { target: { value: "rocket" } });
    expect(
      container.querySelector('[data-section="search"] h3')?.textContent?.trim()
    ).toBe("Search results");
    for (const tab of container.querySelectorAll('[role="tab"]')) {
      expect(tab.getAttribute("aria-selected")).toBe("false");
    }
    await fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("🚀");
    expect(
      JSON.parse(localStorage.getItem("editorcn:emoji-recent") ?? "[]")
    ).toStrictEqual(["🚀"]);
  });

  it("shows an empty state", async () => {
    const { container, input } = renderPicker();
    await fireEvent.input(input, { target: { value: "zzqqxxnotanemoji" } });
    expect(container.querySelector("p")?.textContent).toBe("No emoji found");
  });

  it("starts on recents when there are some", () => {
    localStorage.setItem(
      "editorcn:emoji-recent",
      JSON.stringify(["🚀", "nope"])
    );
    const { container } = renderPicker();
    const recent = container.querySelector('[role="tab"][aria-label="Recent"]');
    expect(recent?.getAttribute("aria-selected")).toBe("true");
    const section = container.querySelector('[data-section="recent"]');
    expect(section?.querySelectorAll("[data-emoji]")).toHaveLength(1);
    expect(section?.textContent).toContain("🚀");
  });

  it("previews the hovered or focused emoji", async () => {
    const { container } = renderPicker();
    const first = container.querySelector<HTMLElement>(
      "[data-emoji]"
    ) as HTMLElement;
    await fireEvent.mouseEnter(first);
    const footer = container.querySelector(".ext-emoji-picker > :last-child");
    expect(footer?.textContent).toContain("Grinning face");
    expect(footer?.textContent).toContain(":grinning:");
  });

  it("moves through the grid with the arrow keys", async () => {
    const { container, input } = renderPicker();
    const buttons = [
      ...container.querySelectorAll<HTMLElement>("[data-emoji]"),
    ];
    await fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(document.activeElement).toBe(buttons[0]);
    await fireEvent.keyDown(buttons[0] as HTMLElement, { key: "ArrowRight" });
    expect(document.activeElement).toBe(buttons[1]);
    await fireEvent.keyDown(buttons[1] as HTMLElement, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(buttons[0]);
    // No layout in happy-dom: every button sits on the same row, so up
    // returns to the search input.
    await fireEvent.keyDown(buttons[0] as HTMLElement, { key: "ArrowUp" });
    expect(document.activeElement).toBe(input);
  });

  it("picks a skin tone, saves it and tones the grid", async () => {
    const { container, onSelect } = renderPicker();
    const toneButton = container.querySelector<HTMLElement>(
      '[aria-label="Skin tone: Default"]'
    ) as HTMLElement;
    await fireEvent.click(toneButton);
    const swatches = [
      ...container.querySelectorAll<HTMLElement>("fieldset button"),
    ];
    expect(swatches).toHaveLength(6);
    expect(document.activeElement).toBe(swatches[0]);
    expect(swatches[0]?.getAttribute("aria-pressed")).toBe("true");
    expect(swatches[5]?.style.background).toBeTruthy();

    await fireEvent.click(swatches[5] as HTMLElement);
    expect(localStorage.getItem("editorcn:emoji-tone")).toBe("5");
    expect(container.querySelector("fieldset")).toBeNull();
    expect(
      container.querySelector('[aria-label="Skin tone: Dark"]')
    ).not.toBeNull();

    const wave = container.querySelector<HTMLElement>(
      '[data-emoji][aria-label="waving hand"]'
    ) as HTMLElement;
    expect(wave.textContent?.trim()).toBe("👋🏿");
    await fireEvent.click(wave);
    expect(onSelect).toHaveBeenCalledWith("👋🏿");
  });

  it("clears the search when a category is chosen", async () => {
    const { container, input } = renderPicker();
    await fireEvent.input(input, { target: { value: "rocket" } });
    const flags = container.querySelector<HTMLElement>(
      '[role="tab"][aria-label="Flags"]'
    ) as HTMLElement;
    await fireEvent.click(flags);
    expect(input.value).toBe("");
    expect(flags.getAttribute("aria-selected")).toBe("true");
    expect(container.querySelector('[data-section="search"]')).toBeNull();
  });
});

describe("emoji picker menu", () => {
  hooks();

  it("opens at the caret and inserts the picked emoji there", async () => {
    const { editor } = await setup();
    editor.commands.insertContent("ab");
    editor.commands.setTextSelection(2);
    openEmojiPicker(editor);
    await tick();

    const panel = dialog();
    const wrapper = panel?.closest<HTMLElement>("[data-ext-floating]");
    expect(wrapper?.style.position).toBe("fixed");
    expect(wrapper?.style.zIndex).toBe("60");
    expect(panel?.classList.contains("ext-popover-content")).toBeTruthy();
    expectNoSlots();

    const rocket = panel?.querySelector<HTMLElement>(
      '[data-emoji][aria-label="rocket"]'
    ) as HTMLElement;
    await fireEvent.click(rocket);
    await tick();
    expect(dialog()).toBeNull();
    expect(editor.getText()).toBe("a🚀b");
  });

  it("closes on Escape and on a pointerdown outside", async () => {
    const { editor } = await setup();
    openEmojiPicker(editor);
    await tick();
    expect(dialog()).not.toBeNull();
    await fireEvent.keyDown(document.body, { key: "Escape" });
    expect(dialog()).toBeNull();

    openEmojiPicker(editor);
    await tick();
    await fireEvent.pointerDown(dialog() as HTMLElement);
    expect(dialog()).not.toBeNull();
    await fireEvent.pointerDown(document.body);
    expect(dialog()).toBeNull();
  });

  it("closes when the editor is destroyed", async () => {
    const { editor } = await setup();
    openEmojiPicker(editor);
    await tick();
    editor.destroy();
    expect(dialog()).toBeNull();
  });
});

describe("emoji toolbar", () => {
  hooks();

  it("opens the picker and inserts the chosen emoji", async () => {
    const { editor } = await setup({ toolbar: true });
    await tick();
    const button = trigger();
    expect(button.disabled).toBeFalsy();
    expect(button.classList.contains("custom-trigger")).toBeTruthy();
    expect(button.querySelector("svg")).not.toBeNull();

    await fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    const panel = document.body.querySelector<HTMLElement>(
      '[role="dialog"][aria-label="Insert emoji"]'
    );
    expect(panel).not.toBeNull();
    expectNoSlots();

    const rocket = panel?.querySelector<HTMLElement>(
      '[data-emoji][aria-label="rocket"]'
    ) as HTMLElement;
    await fireEvent.click(rocket);
    await tick();
    expect(editor.getText()).toBe("🚀");
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("is disabled when the editor is read-only", async () => {
    await setup({ editable: false, toolbar: true });
    await tick();
    expect(trigger().disabled).toBeTruthy();
  });
});
