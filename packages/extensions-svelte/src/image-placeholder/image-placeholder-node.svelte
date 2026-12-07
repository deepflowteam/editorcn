<script lang="ts" module>
  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
</script>

<script lang="ts">
  import ImageIcon from "@lucide/svelte/icons/image";
  import Link from "@lucide/svelte/icons/link";
  import Upload from "@lucide/svelte/icons/upload";

  import { isValidUrl } from "../core/commands";
  import { useToolbar } from "../core/context";
  import type { SvelteNodeViewProps } from "../core/node-view.svelte";
  import NodeViewWrapper from "../core/node-view-wrapper.svelte";
  import Button from "../ui/button.svelte";
  import Input from "../ui/input.svelte";
  import PopoverContent from "../ui/popover-content.svelte";
  import Popover from "../ui/popover.svelte";
  import TabsContent from "../ui/tabs-content.svelte";
  import TabsList from "../ui/tabs-list.svelte";
  import TabsTrigger from "../ui/tabs-trigger.svelte";
  import Tabs from "../ui/tabs.svelte";
  import { cn } from "../ui/utils";

  let { editor, extension, getPos, node, selected }: SvelteNodeViewProps =
    $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const fileInputId = $props.id();
  let open = $state(false);
  let url = $state("");
  let urlError = $state(false);
  let isDragActive = $state(false);
  let isDragReject = $state(false);

  const replaceWithImage = (src: string) => {
    const pos = getPos();
    if (typeof pos !== "number") {
      return;
    }
    editor
      .chain()
      .focus()
      .insertContentAt(
        { from: pos, to: pos + node.nodeSize },
        { attrs: { src, width: "60%" }, type: "image" }
      )
      .run();
  };

  const handleAcceptedFiles = (files: File[]) => {
    for (const file of files) {
      const reader = new FileReader();
      reader.addEventListener("load", () =>
        replaceWithImage(reader.result as string)
      );
      reader.readAsDataURL(file);
    }
    extension.options.onDrop?.(files, editor);
  };

  const handleDragEnter = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    isDragActive = true;
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    isDragActive = false;
    isDragReject = false;
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    isDragActive = false;
    isDragReject = false;

    const files = e.dataTransfer?.files ?? [];
    const accepted: File[] = [];
    const rejected: File[] = [];

    for (const file of files) {
      const mimeTypes = extension.options.allowedMimeTypes as
        | Record<string, string[]>
        | undefined;
      const tooLarge =
        (extension.options.maxSize as number | undefined) &&
        file.size > (extension.options.maxSize as number);

      if (
        mimeTypes &&
        !Object.keys(mimeTypes).some((type) => file.type.match(type))
      ) {
        rejected.push(file);
      } else if (tooLarge) {
        rejected.push(file);
      } else {
        accepted.push(file);
      }
    }

    if (rejected.length > 0) {
      isDragReject = true;
      extension.options.onDropRejected?.(rejected, editor);
    }

    if (accepted.length > 0) {
      handleAcceptedFiles(accepted);
    }
  };

  const handleFileInputChange = (
    e: Event & { currentTarget: EventTarget & HTMLInputElement }
  ) => {
    handleAcceptedFiles([...(e.currentTarget.files || [])]);
  };

  const handleInsertEmbed = (e: SubmitEvent) => {
    e.preventDefault();
    if (!isValidUrl(url)) {
      urlError = true;
      return;
    }
    replaceWithImage(url);
    extension.options.onEmbed?.(url, editor);
  };

  const mimeTypeList = $derived(
    Object.keys(
      (extension.options.allowedMimeTypes as
        | Record<string, string[]>
        | undefined) ?? {
        "image/*": ["image/*"],
      }
    ).join(",")
  );

  const triggerClass = $derived(
    cn(
      "ext-image-placeholder-trigger flex ec-ext-image-placeholder-trigger cursor-pointer items-center focus-visible:outline-none [&>svg]:shrink-0",
      selected &&
        "ext-image-placeholder-trigger--selected ec-ext-image-placeholder-trigger-selected outline-none"
    )
  );

  const uploadZoneClass = $derived(
    cn(
      "ext-image-upload-zone ec-ext-image-upload-zone",
      isDragActive &&
        "ext-image-upload-zone--dragging ec-ext-image-upload-zone-dragging",
      isDragReject &&
        "ext-image-upload-zone--reject ec-ext-image-upload-zone-reject"
    )
  );
</script>

<NodeViewWrapper class="ext-image-placeholder ec-ext-image-placeholder">
  <Popover bind:open>
    {#snippet trigger(props)}
      <button
        {...props}
        aria-label={labels.imagePlaceholder}
        class={triggerClass}
        type="button"
      >
        <ImageIcon />
        {labels.imagePlaceholder}
      </button>
    {/snippet}
    <PopoverContent
      class="ext-image-placeholder-popover ec-ext-image-placeholder-popover"
    >
      <Tabs defaultValue="upload">
        <TabsList>
          <TabsTrigger value="upload">
            <Upload />
            {labels.upload}
          </TabsTrigger>
          <TabsTrigger value="url">
            <Link />
            {labels.embedLink}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="upload">
          <!-- svelte-ignore a11y_no_static_element_interactions (same drag handlers as the React upload zone) -->
          <div
            ondragenter={handleDragEnter}
            ondragleave={handleDragLeave}
            ondragover={handleDragOver}
            ondrop={handleDrop}
            class={uploadZoneClass}
          >
            <input
              type="file"
              accept={mimeTypeList}
              multiple={(extension.options.maxFiles as number | undefined) !==
                1}
              onchange={handleFileInputChange}
              class="ext-sr-only sr-only"
              id={fileInputId}
            />
            <label
              for={fileInputId}
              class="ext-image-upload-label flex ec-ext-image-upload-label cursor-pointer flex-col items-center justify-center select-none [&>svg]:shrink-0"
            >
              <Upload />
              {labels.uploadImageHint}
            </label>
          </div>
        </TabsContent>
        <TabsContent value="url">
          <form
            onsubmit={handleInsertEmbed}
            class="ext-image-embed grid ec-ext-image-embed"
          >
            <Input
              bind:value={url}
              oninput={() => {
                if (urlError) {
                  urlError = false;
                }
              }}
              placeholder={labels.imageUrlPlaceholder}
            />
            {#if urlError}
              <p class="ext-image-error ec-ext-image-error">
                {labels.invalidImageUrl}
              </p>
            {/if}
            <Button
              type="submit"
              class="ext-image-embed-submit ec-ext-image-embed-submit"
            >
              {labels.embedImage}
            </Button>
            <p class="ext-image-hint ec-ext-image-hint">
              {labels.embedImageHint}
            </p>
          </form>
        </TabsContent>
      </Tabs>
    </PopoverContent>
  </Popover>
</NodeViewWrapper>
