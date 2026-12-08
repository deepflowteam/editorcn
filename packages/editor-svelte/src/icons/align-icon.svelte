<script lang="ts" module>
  export type AlignDir = "left" | "center" | "right";

  // [x1, y1, x2, y2] of each line, per alignment.
  export const ALIGN_LINES: Record<AlignDir, [number, number, number, number][]> = {
    center: [
      [21, 6, 3, 6],
      [17, 12, 7, 12],
      [19, 18, 5, 18],
    ],
    left: [
      [21, 6, 3, 6],
      [15, 12, 3, 12],
      [17, 18, 3, 18],
    ],
    right: [
      [21, 6, 3, 6],
      [21, 12, 9, 12],
      [21, 18, 7, 18],
    ],
  };
</script>

<script lang="ts">
  // Embed toolbar icon (used by ResizableNodeView).
  let { dir }: { dir: AlignDir } = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  class="rte-editor-icon"
>
  {#each ALIGN_LINES[dir] as [x1, y1, x2, y2], index (index)}
    <line {x1} {y1} {x2} {y2} />
  {/each}
</svg>
