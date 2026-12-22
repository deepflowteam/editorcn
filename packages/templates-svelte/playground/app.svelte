<script lang="ts">
  import type { JSONContent } from "@tiptap/core";

  import { CollaborativeNotes } from "../src/collaborative-notes";
  import { CommentBox } from "../src/comment-box";
  import { EmailComposer } from "../src/email-composer";
  import { FullBlockEditor } from "../src/full-block-editor";
  import { FullEditor } from "../src/full-editor";
  import { aiDemoTransport } from "./ai-demo-transport";
  import { Button } from "../src/lib/components/ui/button/index.js";
  import { NotePage } from "../src/note-page";
  import { RichTextField } from "../src/rich-text-field";
  import { SimpleDocumentEditor } from "../src/simple-document-editor";
  import {
    BLOCK_EDITOR_CONTENT,
    DEMO_COMMENTS,
    DEMO_DESCRIPTION,
    DEMO_EMAIL,
    DEMO_NOTE,
    EDITOR_CONTENT,
    photo,
    searchPeople,
  } from "./demo";

  const TEMPLATES = [
    "rich-text-field",
    "email-composer",
    "note-page",
    "full-block-editor",
    "simple-document-editor",
    "full-editor",
    "comment-box",
    "collaborative-notes",
  ] as const;

  // `npx liveblocks dev -c "pnpm playground"` sets both for a local server.
  const LIVEBLOCKS_KEY: string | undefined = import.meta.env.VITE_LIVEBLOCKS_PUBLIC_KEY;
  const LIVEBLOCKS_URL: string | undefined = import.meta.env.VITE_LIVEBLOCKS_BASE_URL;
  const LIVEBLOCKS_ROOM =
    new URLSearchParams(location.search).get("room") ?? "editorcn-playground";

  type Choice = (typeof TEMPLATES)[number] | "all";

  const fromHash = (): Choice => {
    const hash = location.hash.slice(1);
    return (TEMPLATES as readonly string[]).includes(hash)
      ? (hash as Choice)
      : "all";
  };

  let current = $state<Choice>(fromHash());
  let dark = $state(false);
  let events = $state<string[]>([]);

  const shows = (name: Choice) => current === "all" || current === name;

  const log = (message: string) => {
    events = [`${new Date().toLocaleTimeString()} ${message}`, ...events].slice(
      0,
      8
    );
  };

  $effect(() => {
    document.documentElement.classList.toggle("dark", dark);
  });

  // The rich text field demo: a controlled value with validation on submit.
  let description = $state<JSONContent>(DEMO_DESCRIPTION);
  let descriptionError = $state<string>();
</script>

<svelte:window onhashchange={() => (current = fromHash())} />

<main class="mx-auto flex max-w-5xl flex-col gap-6 p-6">
  <header class="flex flex-wrap items-center gap-3 text-sm">
    <h1 class="mr-auto text-lg font-semibold">editorcn · Svelte templates</h1>
    <label class="flex items-center gap-1">
      <input type="checkbox" bind:checked={dark} /> Dark
    </label>
  </header>

  <nav class="flex flex-wrap gap-1" aria-label="Templates">
    {#each ["all", ...TEMPLATES] as name (name)}
      <a
        aria-current={current === name ? "page" : undefined}
        class="rounded-md border px-2.5 py-1 text-xs aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
        href={`#${name}`}
      >
        {name}
      </a>
    {/each}
  </nav>

  {#if events.length > 0}
    <ol
      aria-label="Events"
      class="bg-muted/50 text-muted-foreground rounded-md border px-3 py-2 font-mono text-xs"
    >
      {#each events as event, index (index)}
        <li>{event}</li>
      {/each}
    </ol>
  {/if}

  {#if shows("rich-text-field")}
    <section id="rich-text-field" class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">Rich text field</h2>
      <form
        class="mx-auto flex w-full max-w-md flex-col justify-center gap-4 px-4 sm:px-0"
        onsubmit={(event) => {
          event.preventDefault();
          if (!JSON.stringify(description).includes('"text"')) {
            descriptionError = "Add a short description.";
            return;
          }
          log("Description saved");
        }}
      >
        <RichTextField
          bind:value={description}
          description="Shown on the product page."
          error={descriptionError}
          label="Description"
          maxLength={280}
          onChange={() => {
            descriptionError = undefined;
          }}
        />
        <Button class="self-end" size="sm" type="submit">Save</Button>
      </form>
    </section>
  {/if}

  {#if shows("email-composer")}
    <section id="email-composer" class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">Email composer</h2>
      <EmailComposer
        class="mx-auto w-full max-w-2xl"
        initialContent={DEMO_EMAIL}
        initialSubject="Your editorcn trial"
        initialTo="maya@example.com"
        onDiscard={() => log("Discarded")}
        onSend={({ subject, to }) => {
          log(`Message sent to ${to}: ${subject}`);
        }}
      />
    </section>
  {/if}

  {#if shows("note-page")}
    <section id="note-page" class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">Note page</h2>
      <NotePage
        class="mx-auto w-full max-w-3xl"
        initialContent={DEMO_NOTE}
        initialTitle="Q4 planning"
        onChange={(note) => log(`Note changed: ${note.title}`)}
      />
    </section>
  {/if}

  {#if shows("full-block-editor")}
    <section id="full-block-editor" class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">Full block editor</h2>
      <FullBlockEditor
        aiTransport={aiDemoTransport}
        class="mx-auto w-full max-w-3xl text-foreground [&_.ProseMirror]:text-[15px]"
        content={BLOCK_EDITOR_CONTENT}
        markdownFilename="editorcn.md"
        searchUsers={searchPeople}
      />
    </section>
  {/if}

  {#if shows("simple-document-editor")}
    <section id="simple-document-editor" class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">Simple document editor</h2>
      <SimpleDocumentEditor
        collaborators={[
          { name: "Ava Thompson", src: photo("1494790108377-be9c29b29330") },
          { name: "Noah Kim", src: photo("1507003211169-0a1dd7228f2d") },
          { name: "Lena Novak", src: photo("1438761681033-6461ffad8d80") },
        ]}
        onShare={() => log("Share clicked")}
        onTitleChange={(title) => log(`Title: ${title}`)}
      />
    </section>
  {/if}

  {#if shows("full-editor")}
    <section id="full-editor" class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">Full editor</h2>
      <FullEditor
        aiTransport={aiDemoTransport}
        class="[&_.ProseMirror]:text-[15px]"
        content={EDITOR_CONTENT}
        markdownFilename="editorcn.md"
        searchUsers={searchPeople}
      />
    </section>
  {/if}

  {#if shows("collaborative-notes")}
    <section id="collaborative-notes" class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">Collaborative notes</h2>
      {#if LIVEBLOCKS_KEY}
        <CollaborativeNotes
          class="h-[34rem]"
          baseUrl={LIVEBLOCKS_URL}
          initialContent="<p>This page is live. Open it in a second tab and edit together.</p><p></p>"
          onShare={() => log("Share clicked")}
          publicApiKey={LIVEBLOCKS_KEY}
          roomId={LIVEBLOCKS_ROOM}
        />
      {:else}
        <p class="text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
          Set <code>VITE_LIVEBLOCKS_PUBLIC_KEY</code>, or run
          <code>npx liveblocks dev -c "pnpm playground"</code>.
        </p>
      {/if}
    </section>
  {/if}

  {#if shows("comment-box")}
    <section id="comment-box" class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">Comment box</h2>
      <CommentBox
        currentUser={{
          avatar: photo("1534528741775-53994a69daeb"),
          id: "you",
          name: "Sofia Martins",
        }}
        initialComments={DEMO_COMMENTS}
        onDelete={(id) => log(`Deleted ${id}`)}
        onPost={(_, parentId) =>
          log(parentId ? `Replied to ${parentId}` : "Posted a comment")}
        onReact={(id, emoji) => log(`Reacted ${emoji} on ${id}`)}
      />
    </section>
  {/if}
</main>
