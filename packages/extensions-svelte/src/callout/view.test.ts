import { cleanup, fireEvent, render, waitFor } from "@testing-library/svelte";
import type { AnyExtension, Editor } from "@tiptap/core";
import { tick } from "svelte";
import { afterEach, describe, expect, it } from "vitest";

import Harness from "./__tests__/harness.svelte";

const setup = async (content: string, extensions?: AnyExtension[]) => {
  let editor: Editor | undefined;
  let created = false;
  render(Harness, {
    content,
    extensions,
    onEditor: (instance: Editor) => {
      editor = instance;
      instance.on("create", () => {
        created = true;
      });
    },
  });
  // Node views first render before the view is mounted (read-only, like
  // React's) and catch up on `create`, which Tiptap emits on a timeout.
  await waitFor(() => expect(created).toBeTruthy());
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  return editor;
};

const CALLOUT =
  '<div data-type="callout" data-variant="warning"><p>Careful</p></div><p>after</p>';

const trigger = (editor: Editor) =>
  editor.view.dom.querySelector<HTMLButtonElement>(".ext-callout-trigger");

const menu = () =>
  document.body.querySelector<HTMLElement>("[data-ext-floating] [role=menu]");

const toolbarButton = () =>
  document.querySelector<HTMLButtonElement>(".test-callout-toolbar");

const menuItem = (text: string) => {
  const item = [
    ...(menu()?.querySelectorAll<HTMLElement>("[data-dropdown-item]") ?? []),
  ].find((element) => element.textContent?.trim() === text);
  if (!item) {
    throw new Error(`menu item "${text}" not found`);
  }
  return item;
};

// Preset slot tokens: the preprocessor must have replaced every one.
const slotToken = /(?<![\w-])ec-[a-z0-9]/;

const classTokens = () =>
  [...document.querySelectorAll<HTMLElement>("[class]")].flatMap((element) =>
    (element.getAttribute("class") ?? "").split(/\s+/)
  );

describe("CalloutView", () => {
  afterEach(cleanup);

  it("renders the wrapper, icon button, and editable content", async () => {
    const editor = await setup(CALLOUT);
    const wrapper = editor.view.dom.querySelector<HTMLElement>(
      "[data-node-view-wrapper].ext-callout"
    );
    expect(wrapper?.dataset.type).toBe("callout");
    expect(wrapper?.dataset.variant).toBe("warning");
    expect(
      wrapper
        ?.querySelector(".ext-callout-icon")
        ?.getAttribute("contenteditable")
    ).toBe("false");
    const button = trigger(editor);
    expect(button?.getAttribute("aria-label")).toBe("Change callout type");
    expect(button?.getAttribute("aria-haspopup")).toBe("menu");
    expect(button?.querySelector("svg")).not.toBeNull();
    expect(
      wrapper?.querySelector(
        ".ext-callout-content[data-node-view-content] > [data-node-view-content-react]"
      )?.textContent
    ).toBe("Careful");
    expect(
      classTokens().filter((token) => slotToken.test(token))
    ).toStrictEqual([]);
  });

  it("opens the type menu with the current variant checked and focused", async () => {
    const editor = await setup(CALLOUT);
    await fireEvent.click(trigger(editor) as HTMLButtonElement);
    const list = menu();
    expect(list?.getAttribute("aria-label")).toBe("Callout");
    const radios = [
      ...(list?.querySelectorAll<HTMLElement>("[role=menuitemradio]") ?? []),
    ];
    expect(radios.map((item) => item.dataset.variant)).toStrictEqual([
      "info",
      "tip",
      "warning",
      "danger",
      "note",
    ]);
    const checked = radios.filter(
      (item) => item.getAttribute("aria-checked") === "true"
    );
    expect(checked.map((item) => item.dataset.variant)).toStrictEqual([
      "warning",
    ]);
    expect(checked[0]?.querySelector(".ext-callout-check")).not.toBeNull();
    expect(document.activeElement).toBe(checked[0]);
    // No emoji: only the remove item follows the separator.
    expect(list?.querySelector(".ext-dropdown-separator")).not.toBeNull();
    expect(() => menuItem("Use default icon")).toThrow(/not found/);
    expect(menuItem("Remove callout")).toBeTruthy();
    expect(
      classTokens().filter((token) => slotToken.test(token))
    ).toStrictEqual([]);
  });

  it("moves the focus with the arrow keys, wrapping around", async () => {
    const editor = await setup(CALLOUT);
    await fireEvent.click(trigger(editor) as HTMLButtonElement);
    const list = menu() as HTMLElement;
    await fireEvent.keyDown(list, { key: "ArrowDown" });
    expect(document.activeElement).toBe(menuItem("Danger"));
    await fireEvent.keyDown(list, { key: "ArrowDown" });
    await fireEvent.keyDown(list, { key: "ArrowDown" });
    expect(document.activeElement).toBe(menuItem("Remove callout"));
    await fireEvent.keyDown(list, { key: "ArrowDown" });
    expect(document.activeElement).toBe(menuItem("Info"));
    await fireEvent.keyDown(list, { key: "ArrowUp" });
    expect(document.activeElement).toBe(menuItem("Remove callout"));
  });

  it("changes the variant, closes, and returns the focus to the trigger", async () => {
    const editor = await setup(CALLOUT);
    const button = trigger(editor) as HTMLButtonElement;
    button.focus();
    await fireEvent.click(button);
    await fireEvent.click(menuItem("Tip"));
    expect(editor.getJSON().content?.[0]?.attrs?.variant).toBe("tip");
    expect(menu()).toBeNull();
    expect(
      editor.view.dom.querySelector<HTMLElement>(".ext-callout")?.dataset
        .variant
    ).toBe("tip");
    await waitFor(() => expect(document.activeElement).toBe(trigger(editor)));
  });

  it("closes on Escape and returns the focus to the trigger", async () => {
    const editor = await setup(CALLOUT);
    const button = trigger(editor) as HTMLButtonElement;
    button.focus();
    await fireEvent.click(button);
    expect(document.activeElement).toBe(menuItem("Warning"));
    await fireEvent.keyDown(document.activeElement as HTMLElement, {
      key: "Escape",
    });
    expect(menu()).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(button));
  });

  it("shows a custom emoji and resets it from the menu", async () => {
    const editor = await setup(
      '<div data-type="callout" data-emoji="🔥" data-variant="info"><p>Hot</p></div>'
    );
    expect(
      trigger(editor)?.querySelector(".ext-callout-emoji")?.textContent
    ).toBe("🔥");
    await fireEvent.click(trigger(editor) as HTMLButtonElement);
    await fireEvent.click(menuItem("Use default icon"));
    expect(editor.getJSON().content?.[0]?.attrs?.emoji).toBeNull();
    expect(trigger(editor)?.querySelector(".ext-callout-emoji")).toBeNull();
    expect(trigger(editor)?.querySelector("svg")).not.toBeNull();
  });

  it("removes the callout and keeps its content", async () => {
    const editor = await setup(CALLOUT);
    await fireEvent.click(trigger(editor) as HTMLButtonElement);
    await fireEvent.click(menuItem("Remove callout"));
    expect(editor.getHTML()).toBe("<p>Careful</p><p>after</p>");
    expect(menu()).toBeNull();
  });

  it("shows a static icon when read-only and closes an open menu", async () => {
    const editor = await setup(CALLOUT);
    await fireEvent.click(trigger(editor) as HTMLButtonElement);
    expect(menu()).not.toBeNull();
    editor.setEditable(false);
    await tick();
    expect(menu()).toBeNull();
    expect(trigger(editor)?.tagName).toBe("SPAN");
    expect(trigger(editor)?.getAttribute("aria-hidden")).toBe("true");
    expect(trigger(editor)?.querySelector("svg")).not.toBeNull();
    expect(
      classTokens().filter((token) => slotToken.test(token))
    ).toStrictEqual([]);
    editor.setEditable(true);
    await tick();
    expect(trigger(editor)?.tagName).toBe("BUTTON");
  });
});

describe("CalloutToolbar", () => {
  afterEach(cleanup);

  it("wraps the selection in the chosen callout", async () => {
    const editor = await setup("<p>Text</p>");
    editor.commands.setTextSelection(2);
    await tick();
    const button = toolbarButton() as HTMLButtonElement;
    expect(button.getAttribute("aria-label")).toBe("Callout");
    expect(button.disabled).toBeFalsy();
    expect(button.getAttribute("aria-pressed")).toBe("false");
    await fireEvent.click(button);
    expect(menu()).not.toBeNull();
    // No current callout: nothing checked, the first item focused, no remove.
    expect(
      menu()?.querySelector("[role=menuitemradio][aria-checked=true]")
    ).toBeNull();
    expect(document.activeElement).toBe(menuItem("Info"));
    expect(() => menuItem("Remove callout")).toThrow(/not found/);
    await fireEvent.click(menuItem("Danger"));
    expect(menu()).toBeNull();
    expect(editor.isActive("callout", { variant: "danger" })).toBeTruthy();
    await tick();
    expect(button.getAttribute("aria-pressed")).toBe("true");
  });

  it("updates and removes the current callout", async () => {
    const editor = await setup(CALLOUT);
    editor.commands.setTextSelection(3);
    await tick();
    const button = toolbarButton() as HTMLButtonElement;
    expect(button.getAttribute("aria-pressed")).toBe("true");
    await fireEvent.click(button);
    expect(
      menu()?.querySelector<HTMLElement>(
        "[role=menuitemradio][aria-checked=true]"
      )?.dataset.variant
    ).toBe("warning");
    await fireEvent.click(menuItem("Note"));
    expect(editor.getJSON().content?.[0]?.attrs?.variant).toBe("note");
    await fireEvent.click(button);
    await fireEvent.click(menuItem("Remove callout"));
    expect(editor.getHTML()).toBe("<p>Careful</p><p>after</p>");
    await tick();
    expect(button.getAttribute("aria-pressed")).toBe("false");
  });

  it("is disabled without the extension or while read-only", async () => {
    const editor = await setup("<p>Text</p>", []);
    expect(toolbarButton()?.disabled).toBeTruthy();
    editor.destroy();
    cleanup();

    const other = await setup("<p>Text</p>");
    expect(toolbarButton()?.disabled).toBeFalsy();
    await fireEvent.click(toolbarButton() as HTMLButtonElement);
    expect(menu()).not.toBeNull();
    other.setEditable(false);
    await tick();
    expect(toolbarButton()?.disabled).toBeTruthy();
    expect(menu()).toBeNull();
  });
});
