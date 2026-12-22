<script lang="ts">
  import { cn } from "../ui/utils";
  import type { EmbedKind } from "./types";
  import { getYouTubeId } from "./utils";

  let {
    interactive,
    kind,
    uri,
  }: { interactive: boolean; kind: EmbedKind; uri: string } = $props();

  const media = $derived(
    cn(
      "ext-embed-media block w-full",
      !interactive && "pointer-events-none"
    )
  );
  const videoId = $derived(getYouTubeId(uri));
</script>

{#if kind === "audio"}
  <audio class={media} controls preload="metadata" src={uri}></audio>
{:else if kind === "image"}
  <img alt="" class={cn(media, "h-auto")} draggable="false" src={uri} />
{:else if kind === "video"}
  <!-- svelte-ignore a11y_media_has_caption (a linked file has no captions to offer) -->
  <video
    class={cn(media, "aspect-video bg-black")}
    controls
    preload="metadata"
    src={uri}
  ></video>
{:else if videoId}
  <iframe
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen
    class={cn(media, "aspect-video border-0")}
    src="https://www.youtube-nocookie.com/embed/{videoId}"
    title="YouTube video"
  ></iframe>
{/if}
