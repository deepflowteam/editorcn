<script lang="ts" module>
  export const getYouTubeId = (url: string): string | null => {
    const clean = url.trim();
    const patterns = [
      /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
      /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
      /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
      /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
      /(?:youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
      /(?:m\.youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    ];
    for (const pattern of patterns) {
      const match = clean.match(pattern);
      if (match) {
        return match[1] ?? null;
      }
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(clean) ? clean : null;
  };
</script>

<script lang="ts">
  import { findRichTextEditorContext } from "../core/context";
  import { DEFAULT_LABELS } from "../core/labels";
  import type { SvelteNodeViewProps } from "../core/node-view.svelte";
  import ResizableNodeView from "../extensions/resizable-node-view.svelte";

  let props: SvelteNodeViewProps = $props();

  const context = findRichTextEditorContext();
  const labels = $derived(context?.labels ?? DEFAULT_LABELS);

  const rawSrc = $derived((props.node.attrs.src as string | null) || "");
  const videoId = $derived(getYouTubeId(rawSrc) || rawSrc);
  const watchUrl = $derived.by(() => {
    if (!videoId) {
      return;
    }
    return videoId.startsWith("http")
      ? videoId
      : `https://www.youtube.com/watch?v=${videoId}`;
  });
</script>

<ResizableNodeView
  {...props}
  lockAspect
  aspectRatio={16 / 9}
  minWidth={320}
  maxWidth={1200}
  videoSrc={rawSrc}
  {watchUrl}
  onSrcChange={(src) => props.updateAttributes({ src })}
>
  <iframe
    src={`https://www.youtube-nocookie.com/embed/${videoId}`}
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen
    title={labels.youtubeVideoTitle}
    class="rte-embed-iframe"
  ></iframe>
</ResizableNodeView>
