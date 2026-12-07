import { cleanup, fireEvent, render } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Harness from "./__tests__/harness.svelte";

const setup = async (
  content = '<pre><code class="language-javascript">const a = 1;</code></pre>'
) => {
  let editor: Editor | undefined;
  render(Harness, {
    content,
    onEditor: (instance: Editor) => {
      editor = instance;
    },
  });
  await tick();
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  return editor;
};

const settle = async () => {
  await tick();
  // Lets clipboard promises and the like resolve.
  await Promise.resolve();
  await Promise.resolve();
  await tick();
};

const codeBlock = (editor: Editor) => {
  const node = editor.state.doc.firstChild;
  if (node?.type.name !== "codeBlock") {
    throw new Error("no code block");
  }
  return node;
};

const query = <T extends Element = HTMLElement>(selector: string) => {
  const element = document.querySelector<T & Element>(selector);
  if (!element) {
    throw new Error(`missing ${selector}`);
  }
  return element as T;
};

const button = (label: string) =>
  query<HTMLButtonElement>(
    `.ext-code-block-header button[aria-label="${label}"]`
  );

const menuItem = (text: string) => {
  const item = [
    ...document.querySelectorAll<HTMLButtonElement>("[data-dropdown-item]"),
  ].find((element) => element.textContent?.trim() === text);
  if (!item) {
    throw new Error(`missing item ${text}`);
  }
  return item;
};

const optionLabels = () =>
  [...document.querySelectorAll('[role="listbox"] [role="option"]')].map(
    (option) => option.textContent?.trim()
  );

const openLanguageMenu = async () => {
  query<HTMLButtonElement>(".ext-code-block-lang").click();
  await settle();
  return query<HTMLInputElement>('input[role="combobox"]');
};

const openActions = async () => {
  button("More").click();
  await settle();
  return query<HTMLInputElement>('input[aria-label="Search actions"]');
};

const presetTokens = () =>
  [...document.querySelectorAll("[class]")].flatMap((element) =>
    [...element.classList].filter((token) => token.startsWith("ec-"))
  );

describe("CodeBlock node view", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("renders the header, the editable code and no preset slots", async () => {
    const editor = await setup();
    const wrapper = query("[data-node-view-wrapper].ext-code-block");
    expect(wrapper.dataset.language).toBe("javascript");
    expect(query(".ext-code-block-lang").textContent?.trim()).toBe(
      "JavaScript"
    );
    const code = query(
      ".ext-code-block-box pre > code[data-node-view-content] > [data-node-view-content-react]"
    );
    expect(code.textContent).toBe("const a = 1;");
    expect(query("pre").getAttribute("spellcheck")).toBe("false");
    expect(
      query(".ext-code-block-header").getAttribute("contenteditable")
    ).toBe("false");
    expect(button("Copy")).toBeTruthy();
    expect(button("Caption")).toBeTruthy();
    expect(button("More").getAttribute("aria-haspopup")).toBe("dialog");
    expect(presetTokens()).toStrictEqual([]);

    editor.commands.insertContentAt(editor.state.doc.content.size - 1, " ok");
    await tick();
    expect(code.textContent).toBe("const a = 1; ok");
  });

  it("filters the language menu and selects with a click", async () => {
    const editor = await setup();
    const input = await openLanguageMenu();
    expect(document.activeElement).toBe(input);
    expect(optionLabels()).toContain("JavaScript");
    expect(presetTokens()).toStrictEqual([]);

    await fireEvent.input(input, { target: { value: "pyt" } });
    expect(optionLabels()).toStrictEqual(["Python"]);

    await fireEvent.input(input, { target: { value: "zzz" } });
    expect(optionLabels()).toStrictEqual([]);
    expect(query('[role="listbox"]').textContent).toContain("No results");
    expect(input.hasAttribute("aria-activedescendant")).toBeFalsy();

    await fireEvent.input(input, { target: { value: "rust" } });
    menuItem("Rust").click();
    await settle();
    expect(codeBlock(editor).attrs.language).toBe("rust");
    expect(document.querySelector('[role="listbox"]')).toBeNull();
    expect(query("[data-node-view-wrapper]").dataset.language).toBe("rust");
    expect(query(".ext-code-block-lang").textContent?.trim()).toBe("Rust");
  });

  it("moves through the language menu with the keyboard", async () => {
    const editor = await setup();
    const input = await openLanguageMenu();
    const listId = input.getAttribute("aria-controls");
    // Starts on the current language.
    const current = optionLabels().indexOf("JavaScript");
    expect(input.getAttribute("aria-activedescendant")).toBe(
      `${listId}-${current}`
    );
    const selectedOption = query(`[role="option"][aria-selected="true"]`);
    expect(selectedOption.textContent?.trim()).toBe("JavaScript");

    await fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input.getAttribute("aria-activedescendant")).toBe(
      `${listId}-${current + 1}`
    );
    await fireEvent.keyDown(input, { key: "ArrowUp" });
    await fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input.getAttribute("aria-activedescendant")).toBe(
      `${listId}-${current - 1}`
    );

    // Typing resets the selection to the first match; the list wraps.
    await fireEvent.input(input, { target: { value: "java" } });
    expect(optionLabels()).toStrictEqual(["Java", "JavaScript"]);
    await fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input.getAttribute("aria-activedescendant")).toBe(`${listId}-1`);
    await fireEvent.keyDown(input, { key: "Enter" });
    await settle();
    expect(codeBlock(editor).attrs.language).toBe("javascript");

    const again = await openLanguageMenu();
    await fireEvent.input(again, { target: { value: "java" } });
    await fireEvent.keyDown(again, { key: "Enter" });
    await settle();
    expect(codeBlock(editor).attrs.language).toBe("java");
  });

  it("copies the code to the clipboard and resets after 2s", async () => {
    await setup();
    const writeText = vi.fn<(text: string) => Promise<void>>(() =>
      Promise.resolve()
    );
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    vi.useFakeTimers();
    button("Copy").click();
    await vi.advanceTimersByTimeAsync(0);
    await tick();
    expect(writeText).toHaveBeenCalledWith("const a = 1;");
    expect(button("Copied")).toBeTruthy();
    await vi.advanceTimersByTimeAsync(1999);
    expect(
      document.querySelector('button[aria-label="Copied"]')
    ).not.toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    await tick();
    expect(button("Copy")).toBeTruthy();
  });

  it("stays on Copy when the clipboard rejects", async () => {
    await setup();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
    button("Copy").click();
    await settle();
    expect(button("Copy")).toBeTruthy();
  });

  it("toggles wrap from the actions menu", async () => {
    const editor = await setup();
    const input = await openActions();
    expect(document.activeElement).toBe(input);
    expect(query(".ext-code-block-header").dataset.open).toBeDefined();
    const labels = [
      ...document.querySelectorAll(
        ".ext-code-block-actions [data-dropdown-item]"
      ),
    ].map((item) => item.textContent?.trim());
    expect(labels).toStrictEqual([
      "Caption",
      "Copy code",
      "Wrap code",
      "Language",
      "Format code",
    ]);
    const code = query<HTMLElement>("code[data-node-view-content]");
    expect(code.style.whiteSpace).toBe("pre");
    expect(query(".ext-code-block-switch").dataset.checked).toBeUndefined();

    menuItem("Wrap code").click();
    await settle();
    expect(codeBlock(editor).attrs.wrap).toBeTruthy();
    expect(code.style.whiteSpace).toBe("pre-wrap");
    expect(query(".ext-code-block-switch").dataset.checked).toBeDefined();
    expect(editor.getHTML()).toContain("data-wrap");

    // The popover stays open; toggling again unwraps.
    menuItem("Wrap code").click();
    await settle();
    expect(codeBlock(editor).attrs.wrap).toBeFalsy();
    expect(code.style.whiteSpace).toBe("pre");
  });

  it("filters actions and opens the language submenu from the keyboard", async () => {
    const editor = await setup();
    const input = await openActions();
    await fireEvent.input(input, { target: { value: "lang" } });
    const language = menuItem("Language");
    expect(language.getAttribute("aria-haspopup")).toBe("listbox");
    expect(language.getAttribute("aria-expanded")).toBe("false");

    await fireEvent.keyDown(input, { key: "ArrowRight" });
    await settle();
    const submenuInput = query<HTMLInputElement>(
      '.ext-code-block-submenu input[role="combobox"]'
    );
    expect(document.activeElement).toBe(submenuInput);
    expect(language.getAttribute("aria-expanded")).toBe("true");

    // ArrowLeft on an empty search goes back to the actions search.
    await fireEvent.keyDown(submenuInput, { key: "ArrowLeft" });
    await settle();
    expect(document.querySelector(".ext-code-block-submenu")).toBeNull();
    expect(document.activeElement).toBe(input);

    await fireEvent.keyDown(input, { key: "Enter" });
    await settle();
    const again = query<HTMLInputElement>(
      '.ext-code-block-submenu input[role="combobox"]'
    );
    await fireEvent.input(again, { target: { value: "go" } });
    await fireEvent.keyDown(again, { key: "Enter" });
    await settle();
    expect(codeBlock(editor).attrs.language).toBe("go");
    expect(document.querySelector(".ext-code-block-actions")).toBeNull();
  });

  it("keeps submenu hovers from moving the actions menu's pill", async () => {
    await setup();
    await openActions();
    const language = menuItem("Language");
    await fireEvent.mouseEnter(language);
    await settle();
    const submenu = query(".ext-code-block-submenu");
    // Hover opens the submenu without focusing its search.
    expect(document.activeElement).not.toBe(submenu.querySelector("input"));
    const option = query<HTMLElement>(
      '.ext-code-block-submenu [role="option"]'
    );
    Object.defineProperty(option, "offsetTop", { value: 123 });
    await fireEvent.mouseOver(option);
    await tick();
    const pill = (selector: string) =>
      query<HTMLElement>(`${selector} > .ext-dropdown-pill`).style.top;
    // The submenu's own list follows the hover; the actions menu does not.
    expect(pill(".ext-code-block-submenu .ext-code-block-language-list")).toBe(
      "123px"
    );
    expect(pill(".ext-code-block-actions")).not.toBe("123px");
  });

  it("adds, focuses, edits and removes a caption", async () => {
    const editor = await setup();
    button("Caption").click();
    await settle();
    const input = query<HTMLInputElement>(".ext-code-block-caption input");
    expect(codeBlock(editor).attrs.caption).toBe("");
    expect(document.activeElement).toBe(input);
    expect(input.placeholder).toBe("Write a caption...");

    await fireEvent.input(input, { target: { value: "Example" } });
    expect(codeBlock(editor).attrs.caption).toBe("Example");
    expect(editor.getHTML()).toContain('data-caption="Example"');

    await fireEvent.input(input, { target: { value: "" } });
    await fireEvent.keyDown(input, { key: "Backspace" });
    await settle();
    expect(codeBlock(editor).attrs.caption).toBeNull();
    expect(document.querySelector(".ext-code-block-caption")).toBeNull();
  });

  it("renders a read-only header when the editor is not editable", async () => {
    const editor = await setup(
      '<pre data-caption="Read me"><code class="language-python">print(1)</code></pre>'
    );
    editor.setEditable(false);
    await settle();
    expect(query(".ext-code-block-lang").tagName).toBe("SPAN");
    expect(query(".ext-code-block-lang").textContent?.trim()).toBe("Python");
    expect(document.querySelector('button[aria-label="Caption"]')).toBeNull();
    expect(query(".ext-code-block-caption").textContent?.trim()).toBe(
      "Read me"
    );
    expect(document.querySelector(".ext-code-block-caption input")).toBeNull();

    const input = await openActions();
    expect(input).toBeTruthy();
    const labels = [
      ...document.querySelectorAll(
        ".ext-code-block-actions [data-dropdown-item]"
      ),
    ].map((item) => item.textContent?.trim());
    expect(labels).toStrictEqual(["Copy code", "Wrap code"]);

    // Wrapping a read-only block only changes the view.
    menuItem("Wrap code").click();
    await settle();
    expect(codeBlock(editor).attrs.wrap).toBeFalsy();
    expect(
      query<HTMLElement>("code[data-node-view-content]").style.whiteSpace
    ).toBe("pre-wrap");
  });

  it("marks the header active while the selection is inside", async () => {
    const editor = await setup("<p>before</p><pre><code>x = 1</code></pre>");
    const header = query(".ext-code-block-header");
    editor.commands.setTextSelection(1);
    await settle();
    expect(header.dataset.active).toBeUndefined();
    // Inside "x = 1" (the code block starts at 8).
    editor.commands.setTextSelection(11);
    await settle();
    expect(header.dataset.active).toBeDefined();
  });

  it("formats code with Prettier", async () => {
    const editor = await setup(
      '<pre><code class="language-json">{"a":1,"b":[1,2]}</code></pre>'
    );
    await openActions();
    menuItem("Format code").click();
    await vi.waitFor(
      () => {
        expect(codeBlock(editor).textContent).toBe('{ "a": 1, "b": [1, 2] }');
      },
      { timeout: 10_000 }
    );
    expect(document.querySelector(".ext-code-block-actions")).toBeNull();
  });

  it("highlights the code with Shiki decorations once it loads", async () => {
    await setup();
    await vi.waitFor(
      () => {
        const spans = document.querySelectorAll(
          "code[data-node-view-content] span[style]"
        );
        expect(spans.length).toBeGreaterThan(0);
        expect(spans[0]?.getAttribute("style")).toContain("--shiki-light");
      },
      { interval: 50, timeout: 20_000 }
    );
  });
});

describe("CodeBlock mermaid preview", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("shows the rendering status for mermaid blocks only", async () => {
    await setup(
      '<pre><code class="language-mermaid">graph TD; A--&gt;B</code></pre>'
    );
    const preview = query(".ext-code-block-mermaid");
    expect(preview.getAttribute("contenteditable")).toBe("false");
    expect(preview.textContent?.trim()).toBe("Rendering diagram...");
    cleanup();

    await setup();
    expect(document.querySelector(".ext-code-block-mermaid")).toBeNull();
  });
});
