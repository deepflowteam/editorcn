import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";

import DiagramsElements from "./__tests__/diagrams-elements.svelte";
import DiagramsHtml from "./__tests__/diagrams-html.svelte";
import MermaidDiagrams from "./diagrams.svelte";

vi.mock(import("mermaid"), () => ({
  default: {
    initialize: vi.fn<() => void>(),
    render: vi.fn<(id: string, source: string) => Promise<{ svg: string }>>(
      (_id, source) =>
        source.includes("broken")
          ? Promise.reject(new Error("Parse error"))
          : Promise.resolve({ svg: `<svg data-source="${source}"></svg>` })
    ),
  } as never,
}));

const diagram = (source: string) =>
  `<div data-type="mermaid"><pre><code class="language-mermaid">${source}</code></pre></div>`;

describe(MermaidDiagrams, () => {
  afterEach(cleanup);

  it("draws diagrams in rendered HTML and hides the source", async () => {
    const { container } = render(DiagramsHtml, {
      markup: diagram("graph TD\n  A--&gt;B"),
    });
    await vi.waitFor(() =>
      expect(container.querySelector("svg")?.dataset.source).toBe(
        "graph TD\n  A-->B"
      )
    );
    expect(container.querySelector("pre")?.hidden).toBeTruthy();
    expect(container.querySelector(".ext-mermaid-diagrams")).not.toBeNull();
    expect(container.querySelector(".ext-mermaid-svg")?.className).not.toMatch(
      /\bec-/
    );
  });

  it("draws diagrams rendered as Svelte elements", async () => {
    const { container } = render(DiagramsElements);
    await vi.waitFor(() =>
      expect(container.querySelector("svg")?.dataset.source).toBe("graph LR")
    );
  });

  it("keeps the source visible when a diagram fails to render", async () => {
    const { container } = render(DiagramsHtml, {
      markup: diagram("broken") + diagram("graph RL"),
    });
    await vi.waitFor(() =>
      expect(container.querySelector("svg")?.dataset.source).toBe("graph RL")
    );
    const [failed] = container.querySelectorAll('[data-type="mermaid"]');
    expect(failed?.querySelector("svg")).toBeNull();
    expect(failed?.querySelector("pre")?.hidden).toBeFalsy();
  });

  it("draws diagrams added after mounting", async () => {
    const { container, rerender } = render(DiagramsHtml, {
      markup: diagram("graph TD"),
    });
    await vi.waitFor(() =>
      expect(container.querySelector("svg")?.dataset.source).toBe("graph TD")
    );
    await rerender({ markup: diagram("graph TD") + diagram("graph BT") });
    await vi.waitFor(() =>
      expect(
        [...container.querySelectorAll("svg")].map((svg) => svg.dataset.source)
      ).toContain("graph BT")
    );
  });
});
