import { cleanup, fireEvent, render } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import EditorHarness from "./__tests__/editor-harness.svelte";
import { isMentionActive } from "./index";
import type { MentionItem, MentionOptions } from "./index";

const PEOPLE: MentionItem[] = [
  {
    avatar: "https://x.com/ada.png",
    description: "Engineer",
    id: "u1",
    label: "Ada",
  },
  { id: "u2", label: "alan" },
  { id: "u3", label: "Grace" },
];

const filter = (query: string) =>
  PEOPLE.filter((item) =>
    item.label.toLowerCase().startsWith(query.toLowerCase())
  );

// Preset slot tokens: the preprocessor must have replaced every one.
const slotToken = /(?<![\w-])ec-[a-z0-9]/;

const expectNoSlots = () => {
  const tokens = [...document.querySelectorAll<HTMLElement>("[class]")].flatMap(
    (element) => (element.getAttribute("class") ?? "").split(/\s+/)
  );
  expect(tokens.filter((token) => slotToken.test(token))).toStrictEqual([]);
};

const setup = async (
  options: Partial<MentionOptions> = {},
  customItem = false
) => {
  let editor: Editor | undefined;
  render(EditorHarness, {
    customItem,
    onEditor: (instance: Editor) => {
      editor = instance;
    },
    options: { items: filter, ...options },
  });
  await tick();
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  return editor;
};

const list = () =>
  document.body.querySelector<HTMLElement>(".ext-mention-list");

const options = () => [
  ...(list()?.querySelectorAll<HTMLElement>('[role="option"]') ?? []),
];

const selectedIndex = () =>
  options().findIndex(
    (option) => option.getAttribute("aria-selected") === "true"
  );

const type = async (editor: Editor, text: string) => {
  editor.commands.focus("end");
  editor.commands.insertContent(text);
  await vi.waitFor(() => expect(list()).not.toBeNull());
  await tick();
};

const key = (editor: Editor, name: string) =>
  fireEvent.keyDown(editor.view.dom, { key: name });

describe("mention suggestion list", () => {
  // Tiptap's default mention command ends with
  // `getSelection().collapseToEnd()`, which throws in happy-dom when the
  // document has no DOM range (a browser always has one in a focused editor).
  beforeEach(() => {
    const selection = document.getSelection();
    if (selection) {
      vi.spyOn(selection, "collapseToEnd").mockImplementation(() => {});
    }
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("lists matching items with the default avatar, label and description", async () => {
    const editor = await setup();
    await type(editor, "@a");
    await vi.waitFor(() => expect(options()).toHaveLength(2));

    const element = list();
    expect(element?.getAttribute("role")).toBe("listbox");
    expect(element?.getAttribute("aria-busy")).toBe("false");
    expect(isMentionActive(editor.state)).toBeTruthy();

    const [ada, alan] = options();
    expect(ada?.querySelector("img")?.getAttribute("src")).toBe(
      "https://x.com/ada.png"
    );
    expect(ada?.querySelector(".ext-mention-label")?.textContent?.trim()).toBe(
      "Ada"
    );
    expect(
      ada?.querySelector(".ext-mention-description")?.textContent?.trim()
    ).toBe("Engineer");
    expect(alan?.querySelector("img")).toBeNull();
    expect(
      alan?.querySelector("span.ext-mention-avatar")?.textContent?.trim()
    ).toBe("A");
    expect(alan?.querySelector(".ext-mention-description")).toBeNull();

    expect(selectedIndex()).toBe(0);
    expect(editor.view.dom.getAttribute("aria-controls")).toBe(element?.id);
    expect(editor.view.dom.getAttribute("aria-activedescendant")).toBe(
      `${element?.id}-0`
    );
    expectNoSlots();
  });

  it("falls back to the initial when the avatar fails to load", async () => {
    const editor = await setup();
    await type(editor, "@ad");
    await vi.waitFor(() => expect(options()).toHaveLength(1));
    await fireEvent.error(options()[0]?.querySelector("img") as HTMLElement);
    expect(options()[0]?.querySelector("img")).toBeNull();
    expect(
      options()[0]
        ?.querySelector("span.ext-mention-avatar")
        ?.textContent?.trim()
    ).toBe("A");
  });

  it("moves the selection with the arrow keys and inserts on Enter", async () => {
    const editor = await setup();
    await type(editor, "@a");
    await vi.waitFor(() => expect(options()).toHaveLength(2));

    await key(editor, "ArrowDown");
    await tick();
    expect(selectedIndex()).toBe(1);
    await key(editor, "ArrowDown");
    await tick();
    expect(selectedIndex()).toBe(0);
    await key(editor, "ArrowUp");
    await tick();
    expect(selectedIndex()).toBe(1);
    expect(editor.view.dom.getAttribute("aria-activedescendant")).toBe(
      `${list()?.id}-1`
    );

    await key(editor, "Enter");
    await tick();
    const mention = editor.getJSON().content?.[0]?.content?.[0];
    expect(mention).toMatchObject({
      attrs: { id: "u2", label: "alan" },
      type: "mention",
    });
    expect(editor.getText()).toBe("@alan ");
    expect(list()).toBeNull();
    expect(editor.view.dom.hasAttribute("aria-controls")).toBeFalsy();
    expect(editor.view.dom.hasAttribute("aria-activedescendant")).toBeFalsy();
  });

  it("inserts on Tab and on click", async () => {
    const editor = await setup();
    await type(editor, "@gr");
    await vi.waitFor(() => expect(options()).toHaveLength(1));
    await key(editor, "Tab");
    await tick();
    expect(editor.getText()).toBe("@Grace ");

    await type(editor, "@ad");
    await vi.waitFor(() => expect(options()).toHaveLength(1));
    await fireEvent.mouseEnter(options()[0] as HTMLElement);
    await fireEvent.click(options()[0] as HTMLElement);
    await tick();
    expect(editor.getText()).toBe("@Grace @Ada ");
    expect(
      editor.view.dom.querySelectorAll('span[data-type="mention"]')
    ).toHaveLength(2);
  });

  it("shows the heading, a loading state for async items, then the results", async () => {
    const pending = Promise.withResolvers<MentionItem[]>();
    const items = vi.fn<MentionOptions["items"]>(() => pending.promise);
    const editor = await setup({ heading: "People", items });
    await type(editor, "@a");

    expect(
      list()?.querySelector(".ext-mention-heading")?.textContent?.trim()
    ).toBe("People");
    expect(
      list()?.querySelector(".ext-mention-empty")?.textContent?.trim()
    ).toBe("Searching…");
    expect(list()?.getAttribute("aria-busy")).toBe("true");
    expect(editor.view.dom.getAttribute("aria-controls")).toBe(list()?.id);
    expect(editor.view.dom.hasAttribute("aria-activedescendant")).toBeFalsy();
    expect(items).toHaveBeenCalledWith("a", editor);

    pending.resolve(filter("a"));
    await vi.waitFor(() => expect(options()).toHaveLength(2));
    expect(list()?.getAttribute("aria-busy")).toBe("false");
    expect(list()?.querySelector(".ext-mention-empty")).toBeNull();
  });

  it("shows an empty state and lets keys through", async () => {
    const editor = await setup();
    await type(editor, "@zz");
    await vi.waitFor(() =>
      expect(
        list()?.querySelector(".ext-mention-empty")?.textContent?.trim()
      ).toBe("No results")
    );
    expect(options()).toHaveLength(0);
    await key(editor, "Enter");
    await tick();
    expect(editor.getJSON().content).toHaveLength(2);
  });

  it("waits for the debounce before fetching", async () => {
    const items = vi.fn<MentionOptions["items"]>(filter);
    const editor = await setup({ debounce: 40, items });
    await type(editor, "@a");
    expect(items).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(options()).toHaveLength(2));
    expect(items).toHaveBeenCalledOnce();
  });

  it("renders items with the renderItem snippet", async () => {
    const editor = await setup({}, true);
    await type(editor, "@gr");
    await vi.waitFor(() => expect(options()).toHaveLength(1));
    expect(options()[0]?.querySelector(".custom-item")?.textContent).toBe(
      "Grace (u3)"
    );
    expect(options()[0]?.querySelector(".ext-mention-avatar")).toBeNull();
  });

  it("removes the whole mention with Backspace", async () => {
    const editor = await setup();
    await type(editor, "@gr");
    await vi.waitFor(() => expect(options()).toHaveLength(1));
    await key(editor, "Enter");
    await tick();
    // Right after the mention (before the trailing space).
    editor.commands.setTextSelection(2);
    editor.commands.keyboardShortcut("Backspace");
    expect(editor.getJSON().content?.[0]?.content).toStrictEqual([
      { text: " ", type: "text" },
    ]);
  });
});
