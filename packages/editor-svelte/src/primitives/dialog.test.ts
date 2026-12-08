import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";

import EmbedDialog from "../controls/__tests__/embed-dialog-harness.svelte";

describe("Dialog", () => {
  afterEach(() => {
    cleanup();
  });

  it("opens from a child trigger and calls onOpenChange", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { container } = render(EmbedDialog, { props: { onOpenChange } });
    await fireEvent.click(
      container.querySelector<HTMLElement>(
        "button[aria-label=Embed]"
      ) as HTMLElement
    );
    expect(onOpenChange).toHaveBeenCalledWith(true);
    const content = document.querySelector("[data-slot=dialog-content]");
    expect(content).not.toBeNull();
    expect(
      document.querySelector("[data-slot=dialog-title]")?.textContent
    ).toBe("Embed YouTube video");
    expect(
      content?.querySelector("button[data-slot=dialog-close]")
    ).not.toBeNull();
    expect(document.querySelector("[data-slot=dialog-overlay]")).not.toBeNull();
  });

  it("closes from its close button", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { container } = render(EmbedDialog, { props: { onOpenChange } });
    await fireEvent.click(
      container.querySelector<HTMLElement>(
        "button[aria-label=Embed]"
      ) as HTMLElement
    );
    await fireEvent.click(
      document.querySelector<HTMLElement>(
        "[data-slot=dialog-content] button[data-slot=dialog-close]"
      ) as HTMLElement
    );
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});
