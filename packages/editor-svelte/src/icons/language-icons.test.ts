import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it } from "vitest";

import { DEFAULT_ICONS } from "./icons";
import { DEFAULT_LANGUAGE_ICONS } from "./language-icons";

describe("default language icons", () => {
  afterEach(() => {
    cleanup();
  });

  it("has an icon for each language the React package has", () => {
    expect(Object.keys(DEFAULT_LANGUAGE_ICONS)).toStrictEqual([
      "bash",
      "c",
      "cpp",
      "css",
      "go",
      "html",
      "java",
      "javascript",
      "json",
      "kotlin",
      "markdown",
      "php",
      "plaintext",
      "python",
      "ruby",
      "rust",
      "sql",
      "swift",
      "typescript",
      "xml",
      "yaml",
    ]);
  });

  it("is the default languageIcons", () => {
    expect(DEFAULT_ICONS.languageIcons).toBe(DEFAULT_LANGUAGE_ICONS);
  });

  it("renders each icon as an SVG with the class it is given", () => {
    const svgNamespace = "http://www.w3.org/2000/svg";
    for (const [language, Icon] of Object.entries(DEFAULT_LANGUAGE_ICONS)) {
      const { container, unmount } = render(Icon, {
        props: { class: "my-icon" },
      });
      const svg = container.querySelector("svg");
      expect({
        childNamespace: svg?.firstElementChild?.namespaceURI,
        className: svg?.getAttribute("class"),
        language,
        namespace: svg?.namespaceURI,
        strokeWidth: svg?.getAttribute("stroke-width"),
      }).toStrictEqual({
        childNamespace: svgNamespace,
        className: "my-icon",
        language,
        namespace: svgNamespace,
        strokeWidth: "1.5",
      });
      unmount();
    }
  });
});
