<script lang="ts">
  import { untrack } from "svelte";

  import type { SvelteNodeViewProps } from "../core/node-view.svelte";
  import { findRichTextEditorContext } from "../core/context";
  import { DEFAULT_LABELS } from "../core/labels";
  import ResizableNodeView from "../extensions/resizable-node-view.svelte";
  import { loadTwitterScript } from "./twitter-widgets";

  let props: SvelteNodeViewProps = $props();

  const context = findRichTextEditorContext();
  const labels = $derived(context?.labels ?? DEFAULT_LABELS);

  let container = $state<HTMLDivElement | null>(null);
  let loading = $state(true);
  let failed = $state(false);
  let retryCount = $state(0);
  const tweetId = $derived(props.node.attrs.tweetId as string | null);

  let renderedTweetId: string | null = null;
  let activeRenderId = 0;

  // Renders the tweet when the id changes or on retry. Unlike React, a failure
  // does not re-run the effect (React lists `failed` as a dependency, which
  // retries in a loop); the Retry button does.
  $effect(() => {
    const target = container;
    const id = tweetId;
    void retryCount;
    if (!(target && id)) {
      return;
    }

    return untrack(() => {
      if (renderedTweetId === id && target.children.length > 0 && !failed) {
        loading = false;
        return;
      }

      let isCancelled = false;
      activeRenderId += 1;
      const renderId = activeRenderId;
      loading = true;
      failed = false;

      const isCurrent = () => !isCancelled && renderId === activeRenderId;

      const render = async () => {
        try {
          await loadTwitterScript();
          if (!(isCurrent() && container)) {
            return;
          }

          const { twttr } = window;
          if (!twttr?.widgets) {
            throw new Error("Twitter widgets script unavailable");
          }

          container.innerHTML = "";
          const el = await twttr.widgets.createTweet(id, container);

          if (!(isCurrent() && container)) {
            if (el && typeof (el as HTMLElement).remove === "function") {
              (el as HTMLElement).remove();
            } else if (container) {
              container.innerHTML = "";
            }
            return;
          }

          if (!el) {
            throw new Error("Tweet could not be embedded");
          }

          // Safety guard: ensure only one tweet element remains in the container
          while (container.children.length > 1) {
            container.firstElementChild?.remove();
          }

          renderedTweetId = id;
        } catch {
          if (isCurrent()) {
            failed = true;
            renderedTweetId = null;
          }
        } finally {
          if (isCurrent()) {
            loading = false;
          }
        }
      };

      void render();

      return () => {
        isCancelled = true;
      };
    });
  });

  const handleRetry = () => {
    retryCount += 1;
  };
</script>

<ResizableNodeView {...props} lockAspect={false} minWidth={300} maxWidth={1200}>
  {#if loading}
    <div class="rte-embed-loading ec-rte-embed-loading">{labels.tweetLoading}</div>
  {/if}
  {#if !loading && failed}
    <div class="rte-embed-error">
      <p>{labels.tweetLoadError}</p>
      <button type="button" onclick={handleRetry}>{labels.tweetRetry}</button>
    </div>
  {/if}
  <div bind:this={container}></div>
</ResizableNodeView>
