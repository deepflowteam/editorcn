<!--
  @component
  The AI menu, port of the React `AiMenu`. Render it once next to the editor:
  it shows while the AI state is open (after `aiOpen`, the Ask AI bubble
  button, the toolbar button or the `/ai` slash command), portalled to
  `document.body`, with the presets, a prompt, and accept, discard, stop and
  retry for the reply.

  Props: `editor` (else the `ToolbarProvider`'s), `presets` (default
  `DEFAULT_AI_PRESETS`), `icons` (icon components keyed by preset id, merged
  over the defaults).
-->
<script lang="ts" module>
  import AlignLeft from "@lucide/svelte/icons/text-align-start";
  import Expand from "@lucide/svelte/icons/expand";
  import Feather from "@lucide/svelte/icons/feather";
  import ListTodo from "@lucide/svelte/icons/list-todo";
  import PenLine from "@lucide/svelte/icons/pen-line";
  import Shrink from "@lucide/svelte/icons/shrink";
  import SpellCheck from "@lucide/svelte/icons/spell-check";
  import WandSparkles from "@lucide/svelte/icons/wand-sparkles";

  import type { IconComponent } from "../core/icon";
  import type { ToolbarComponentProps } from "../core/types";
  import type { AiPreset } from "./types";

  export interface AiMenuProps extends ToolbarComponentProps {
    presets?: AiPreset[];
    icons?: Partial<Record<string, IconComponent>>;
  }

  const DEFAULT_ICONS: Record<string, IconComponent> = {
    "action-items": ListTodo,
    continue: PenLine,
    "fix-spelling": SpellCheck,
    improve: WandSparkles,
    longer: Expand,
    shorter: Shrink,
    simplify: Feather,
    summarize: AlignLeft,
  };
</script>

<script lang="ts">
  import { untrack } from "svelte";

  import { useToolbarEditor } from "../core/context";
  import { useEditable } from "../core/editor-state.svelte";
  import { getAiState } from "./index";
  import AiMenuPanel from "./menu-panel.svelte";
  import { DEFAULT_AI_PRESETS } from "./prompt";
  import type { AiState } from "./types";

  let {
    editor: editorProp,
    icons,
    presets = DEFAULT_AI_PRESETS,
  }: AiMenuProps = $props();

  const editor = useToolbarEditor(() => editorProp);
  const editable = useEditable(() => editor.current);
  let ai = $state.raw<AiState | undefined>();

  $effect(() => {
    const target = editor.current;
    if (!target) {
      return;
    }
    // Transactions fire inside whatever dispatched them, often an effect.
    const update = () => {
      untrack(() => {
        ai = getAiState(target);
      });
    };
    update();
    target.on("transaction", update);
    return () => {
      target.off("transaction", update);
      untrack(() => {
        ai = undefined;
      });
    };
  });

  const merged = $derived({ ...DEFAULT_ICONS, ...icons });
</script>

{#if editor.current && ai?.open && editable.current}
  <AiMenuPanel {ai} editor={editor.current} icons={merged} {presets} />
{/if}
