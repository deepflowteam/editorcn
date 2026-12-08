<script lang="ts">
  import Keyboard from "@lucide/svelte/icons/keyboard";

  import { buttonVariants } from "$lib/components/ui/button/index.js";
  import * as Kbd from "$lib/components/ui/kbd/index.js";
  import * as Popover from "$lib/components/ui/popover/index.js";
  import { cn } from "$lib/utils.js";

  import { SCROLLBAR, SHORTCUTS } from "./constants";

  const mod = /Mac|iPhone|iPad/.test(globalThis.navigator?.userAgent ?? "")
    ? "⌘"
    : "Ctrl";
</script>

<Popover.Root>
  <Popover.Trigger
    class={cn(
      buttonVariants({
        class: "text-muted-foreground h-6 gap-1.5 px-2 text-xs",
        size: "sm",
        variant: "ghost",
      })
    )}
  >
    <Keyboard class="size-3.5" />
    Shortcuts
  </Popover.Trigger>
  <Popover.Content
    align="end"
    class={cn("max-h-80 w-72 overflow-y-auto p-3", SCROLLBAR)}
    side="top"
  >
    <p class="mb-2 text-sm font-medium">Keyboard shortcuts</p>
    {#each SHORTCUTS as section (section.title)}
      <div class="mb-3 last:mb-0">
        <p class="text-muted-foreground mb-1 text-xs">
          {section.title}
        </p>
        {#each section.items as [label, keys] (label)}
          <div class="flex items-center justify-between py-1 text-sm">
            {label}
            <Kbd.Group>
              {#each keys.split("+") as key (key)}
                <Kbd.Root>{key === "Mod" ? mod : key}</Kbd.Root>
              {/each}
            </Kbd.Group>
          </div>
        {/each}
      </div>
    {/each}
  </Popover.Content>
</Popover.Root>
