// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";

import StaticRenderer from "./static-renderer.svelte";

describe("StaticRenderer on the server", () => {
  it("renders without window", () => {
    expect("window" in globalThis).toBeFalsy();
    const { body } = render(StaticRenderer, {
      props: {
        content: '<p>safe</p><img src="x" onerror="alert(1)">',
        sanitize: true,
      },
    });
    expect(body).toContain("<p>safe</p>");
    expect(body).not.toMatch(/onerror/i);
  });
});
