import { cleanup, render } from "@testing-library/svelte";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it } from "vitest";

import { Embed } from "../../extensions-svelte/src/embed";
import { sanitizeHtml, StaticRenderer } from "./index";

describe("embed static rendering", () => {
  afterEach(cleanup);

  it("renders media from JSON content", () => {
    const { container } = render(StaticRenderer, {
      props: {
        content: {
          content: [
            {
              attrs: {
                align: "left",
                node: "youtube",
                uri: "https://youtu.be/dQw4w9WgXcQ",
                width: 420,
              },
              type: "embed",
            },
            {
              attrs: { node: "video", uri: "https://example.com/a.mp4" },
              type: "embed",
            },
          ],
          type: "doc",
        },
        extensions: [StarterKit, Embed],
      },
    });
    const html = container.innerHTML;
    expect(html).toContain(
      'src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"'
    );
    expect(html).toContain('data-align="left"');
    expect(html).toMatch(/<iframe allow="[^"]*fullscreen/);
    expect(html).toContain("width:420px");
    expect(html).toMatch(/<video[^>]*src="https:\/\/example.com\/a.mp4"/);
  });

  it("keeps embed media and links when sanitizing HTML", () => {
    const clean = sanitizeHtml(
      '<div data-type="embed" data-node="audio" data-uri="https://example.com/a.mp3" style="width: 320px"><audio controls="" preload="metadata" src="https://example.com/a.mp3"></audio></div>'
    );
    expect(clean).toContain('data-node="audio"');
    expect(clean).toContain('data-uri="https://example.com/a.mp3"');
    expect(clean).toContain(
      '<audio controls preload="metadata" src="https://example.com/a.mp3">'
    );
  });

  it("drops unsafe media sources", () => {
    const clean = sanitizeHtml(
      '<video src="data:text/html,x"></video><iframe src="https://evil.example/embed"></iframe>'
    );
    expect(clean).not.toContain("data:text");
    expect(clean).not.toContain("evil.example");
  });
});
