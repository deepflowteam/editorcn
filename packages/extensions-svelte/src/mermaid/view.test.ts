import { cleanup, fireEvent, render } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Mermaid } from ".";
import Harness from "./__tests__/harness.svelte";
import { renderCached } from "./render";
import MermaidToolbar from "./toolbar.svelte";

vi.mock(import("./render"), async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    renderCached: vi.fn<typeof actual.renderCached>((source, theme) =>
      source.includes("broken")
        ? Promise.reject(new Error("Parse error on line 1"))
        : Promise.resolve(
            `<svg data-source="${source}" data-theme="${theme}"></svg>`
          )
    ),
  };
});

const setup = async (
  content: string,
  { editable = true, toolbar = false } = {}
) => {
  let editor: Editor | undefined;
  const result = render(Harness, {
    content,
    editable,
    extensions: [StarterKit.configure({ trailingNode: false }), Mermaid],
    onEditor: (instance: Editor) => {
      editor = instance;
    },
    toolbar: toolbar ? MermaidToolbar : undefined,
  });
  await tick();
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  return { container: result.container, editor };
};

const diagram = (source: string) =>
  `<div data-type="mermaid"><pre><code>${source}</code></pre></div>`;

const dom = (editor: Editor) => editor.view.dom as HTMLElement;

const button = (root: HTMLElement, label: string) => {
  const found = [...root.querySelectorAll("button")].find(
    (item) => item.getAttribute("aria-label") === label
  );
  if (!found) {
    throw new Error(`no button "${label}"`);
  }
  return found;
};

const expectNoSlots = (root: HTMLElement) => {
  for (const element of root.querySelectorAll("[class]")) {
    expect(element.getAttribute("class")).not.toMatch(/(^|\s)ec-/);
  }
};

const mermaidValues = (editor: Editor) =>
  (editor.getJSON().content ?? [])
    .filter((node) => node.type === "mermaid")
    .map((node) => node.attrs?.value);

describe("mermaid node view", () => {
  beforeEach(() => {
    vi.mocked(renderCached).mockClear();
  });

  afterEach(() => {
    cleanup();
    document.documentElement.classList.remove("dark");
  });

  it("renders the diagram in a card with hover actions", async () => {
    const { editor } = await setup(diagram("graph TD\n  A--&gt;B"));
    const box = dom(editor).querySelector(
      "[data-node-view-wrapper].ext-mermaid[data-type=mermaid] .ext-mermaid-box"
    );
    expect(box).not.toBeNull();
    await vi.waitFor(() =>
      expect(
        dom(editor).querySelector<SVGElement>(".ext-mermaid-svg svg")?.dataset
          .source
      ).toBe("graph TD\n  A-->B")
    );
    expect(renderCached).toHaveBeenCalledWith("graph TD\n  A-->B", "default");
    expect(button(dom(editor), "Copy source").disabled).toBeFalsy();
    expect(button(dom(editor), "Edit")).toBeDefined();
    expect(button(dom(editor), "Delete")).toBeDefined();
    expectNoSlots(dom(editor));
  });

  it("shows the parse error when the source does not render", async () => {
    const { editor } = await setup(diagram("broken"));
    await vi.waitFor(() =>
      expect(
        dom(editor).querySelector(".ext-mermaid-fallback output")?.textContent
      ).toBe("Parse error on line 1")
    );
    expect(dom(editor).querySelector("pre code")?.textContent).toBe("broken");
  });

  it("opens an empty diagram in the editor and applies the source", async () => {
    const { editor } = await setup("<p></p>");
    editor.commands.setMermaid();
    await tick();
    const textarea = dom(editor).querySelector<HTMLTextAreaElement>(
      ".ext-mermaid-frame textarea.ext-mermaid-source"
    );
    expect(textarea).not.toBeNull();
    expect(document.activeElement).toBe(textarea);
    expect(textarea?.placeholder).toContain("graph TD");
    expect(
      dom(editor).querySelector(".ext-mermaid-empty")?.textContent
    ).toContain("Empty diagram");
    expectNoSlots(dom(editor));

    if (!textarea) {
      return;
    }
    await fireEvent.input(textarea, { target: { value: "graph LR\n  X-->Y" } });
    expect(
      dom(editor).querySelector(".ext-mermaid-header")?.textContent
    ).toContain("2 lines");
    await vi.waitFor(() =>
      expect(
        dom(editor).querySelector<SVGElement>(".ext-mermaid-svg svg")?.dataset
          .source
      ).toBe("graph LR\n  X-->Y")
    );

    const apply = [
      ...dom(editor).querySelectorAll<HTMLButtonElement>(
        ".ext-mermaid-footer button"
      ),
    ].find((item) => item.textContent?.trim() === "Apply");
    apply?.click();
    await tick();
    expect(mermaidValues(editor)).toStrictEqual(["graph LR\n  X-->Y"]);
    expect(dom(editor).querySelector(".ext-mermaid-frame")).toBeNull();
    expect(dom(editor).querySelector(".ext-mermaid-box")).not.toBeNull();
  });

  it("deletes an empty diagram on cancel", async () => {
    const { editor } = await setup("<p></p>");
    editor.commands.setMermaid();
    await tick();
    const textarea = dom(editor).querySelector<HTMLTextAreaElement>(
      "textarea.ext-mermaid-source"
    );
    if (!textarea) {
      throw new Error("no textarea");
    }
    await fireEvent.keyDown(textarea, { key: "Escape" });
    await tick();
    expect(mermaidValues(editor)).toStrictEqual([]);
  });

  it("edits an existing diagram, then cancels or applies with the keyboard", async () => {
    const { editor } = await setup(diagram("graph TD"));
    button(dom(editor), "Edit").click();
    await tick();
    const textarea = dom(editor).querySelector<HTMLTextAreaElement>(
      "textarea.ext-mermaid-source"
    );
    if (!textarea) {
      throw new Error("no textarea");
    }
    expect(textarea.value).toBe("graph TD");
    const save = [
      ...dom(editor).querySelectorAll<HTMLButtonElement>(
        ".ext-mermaid-footer button"
      ),
    ].find((item) => item.textContent?.trim() === "Apply");
    expect(save?.disabled).toBeTruthy();

    await fireEvent.input(textarea, { target: { value: "graph BT" } });
    expect(save?.disabled).toBeFalsy();
    const cancel = [
      ...dom(editor).querySelectorAll<HTMLButtonElement>(
        ".ext-mermaid-footer button"
      ),
    ].find((item) => item.textContent?.trim() === "Cancel");
    cancel?.click();
    await tick();
    expect(mermaidValues(editor)).toStrictEqual(["graph TD"]);
    expect(dom(editor).querySelector(".ext-mermaid-frame")).toBeNull();

    const box = dom(editor).querySelector(".ext-mermaid-box");
    if (!box) {
      throw new Error("no card");
    }
    await fireEvent.dblClick(box);
    const again = dom(editor).querySelector<HTMLTextAreaElement>(
      "textarea.ext-mermaid-source"
    );
    if (!again) {
      throw new Error("no textarea");
    }
    expect(again.value).toBe("graph TD");
    await fireEvent.input(again, { target: { value: "graph RL" } });
    await fireEvent.keyDown(again, { ctrlKey: true, key: "Enter" });
    await tick();
    expect(mermaidValues(editor)).toStrictEqual(["graph RL"]);
  });

  it("switches between code, split and preview layouts", async () => {
    const { editor } = await setup(diagram("graph TD"));
    button(dom(editor), "Edit").click();
    await tick();
    const panel = () => dom(editor).querySelector(".ext-mermaid-panel");
    expect(panel()?.querySelector("textarea")).not.toBeNull();
    await vi.waitFor(() =>
      expect(panel()?.querySelector(".ext-mermaid-preview")).not.toBeNull()
    );

    button(dom(editor), "Code").click();
    await tick();
    expect(panel()?.querySelector("textarea")).not.toBeNull();
    expect(panel()?.querySelector(".ext-mermaid-preview")).toBeNull();
    expect(button(dom(editor), "Code").getAttribute("aria-pressed")).toBe(
      "true"
    );

    button(dom(editor), "Preview").click();
    await tick();
    expect(panel()?.querySelector("textarea")).toBeNull();
    await vi.waitFor(() =>
      expect(panel()?.querySelector(".ext-mermaid-preview")).not.toBeNull()
    );
  });

  it("deletes the diagram from the card", async () => {
    const { editor } = await setup(diagram("graph TD"));
    button(dom(editor), "Delete").click();
    await tick();
    expect(mermaidValues(editor)).toStrictEqual([]);
  });

  it("hides edit actions when the editor is read-only", async () => {
    const { editor } = await setup(diagram("graph TD"), { editable: false });
    expect(dom(editor).querySelector(".ext-mermaid-box")).not.toBeNull();
    expect(() => button(dom(editor), "Edit")).toThrow('no button "Edit"');
    expect(() => button(dom(editor), "Delete")).toThrow('no button "Delete"');
    const box = dom(editor).querySelector(".ext-mermaid-box");
    if (box) {
      await fireEvent.dblClick(box);
    }
    expect(dom(editor).querySelector(".ext-mermaid-frame")).toBeNull();
  });

  it("re-renders in the dark theme", async () => {
    const { editor } = await setup(diagram("graph TD"));
    await vi.waitFor(() =>
      expect(
        dom(editor).querySelector<SVGElement>(".ext-mermaid-svg svg")?.dataset
          .theme
      ).toBe("default")
    );
    document.documentElement.classList.add("dark");
    await vi.waitFor(() =>
      expect(
        dom(editor).querySelector<SVGElement>(".ext-mermaid-svg svg")?.dataset
          .theme
      ).toBe("dark")
    );
    expect(renderCached).toHaveBeenCalledWith("graph TD", "dark");
  });
});

describe("mermaid toolbar", () => {
  afterEach(cleanup);

  it("inserts a diagram", async () => {
    const { container, editor } = await setup("<p></p>", { toolbar: true });
    const trigger = button(container, "Diagram");
    expect(trigger.disabled).toBeFalsy();
    expectNoSlots(container);
    trigger.click();
    await tick();
    expect(mermaidValues(editor)).toStrictEqual([null]);
  });

  it("is disabled when the editor is read-only", async () => {
    const { container } = await setup("<p></p>", {
      editable: false,
      toolbar: true,
    });
    await tick();
    expect(button(container, "Diagram").disabled).toBeTruthy();
  });
});
