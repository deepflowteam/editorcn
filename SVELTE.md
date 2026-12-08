# editorcn for Svelte

This fork of [shadcn-labs/editorcn](https://github.com/shadcn-labs/editorcn) (MIT) adds a Svelte 5 port of the editors and extensions, published as a [shadcn-svelte](https://shadcn-svelte.com) registry. The React packages, docs app and registry are upstream's and stay untouched, so upstream changes merge cleanly.

## What the fork adds

| Path                                             | What                                                                                                                         |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `packages/editor-svelte`                         | Port of `packages/editor` (toolbar editor), on bits-ui                                                                       |
| `packages/block-editor-svelte`                   | Port of `packages/block-editor` (drag handle, slash command, bubble menu, bottom bar)                                        |
| `packages/extensions-svelte`                     | Port of `packages/extensions` (all 10 extensions), with `SvelteNodeViewRenderer`, the counterpart of `ReactNodeViewRenderer` |
| `packages/static-renderer-svelte`                | Port of `packages/static-renderer` (read-only rendering of editor content)                                                   |
| `packages/templates-svelte`                      | Ports of the 7 templates in `apps/web/src/components/templates`, on shadcn-svelte components                                 |
| `scripts/preset-svelte.ts`                       | Svelte preprocessor that inlines preset slots (`ec-*`) in `.svelte` files                                                    |
| `scripts/inline-presets-dist.ts`                 | Inlines slots left in the `.d.ts` files that `svelte-package` writes                                                         |
| `scripts/registry/svelte.ts`, `svelte-verify.ts` | Build and verify `apps/web/public/r/svelte/` (one item per React item, every preset); run by `pnpm build:registry`           |
| `scripts/upstream-report.ts`                     | Lists upstream changes and the Svelte files that mirror them                                                                 |
| `.github/workflows/upstream-sync.yml`            | Daily upstream sync pull request                                                                                             |

Each package's README covers its API and its differences from React.

Install from the registry:

```bash
npx shadcn-svelte@latest add https://raw.githubusercontent.com/deepflowteam/editorcn/main/apps/web/public/r/svelte/editor.json
```

Templates install the editorcn items they use and the shadcn-svelte components they use (avatar, button, …) as registry dependencies, so a project needs `shadcn-svelte init` first:

```bash
npx shadcn-svelte@latest add https://raw.githubusercontent.com/deepflowteam/editorcn/main/apps/web/public/r/svelte/comment-box.json
```

The registry is generated into `apps/web/public/r/svelte/` and served straight from this repository's `main` branch, so a push publishes it. For presets use `…/r/svelte/presets/<compact|sharp|soft>/<name>.json`. If the fork gets its own site, serve the same folder there and update the URLs.

## Keeping up with upstream

Every day `upstream-sync.yml` fetches upstream `main`. When there are new commits, it pushes them to `upstream-main` and opens or updates the pull request **Sync upstream shadcn-labs/editorcn** into `main`. The pull request lists:

- the upstream commits;
- whether the merge is clean, and if so the results of `pnpm check`, `pnpm test`, `pnpm build:registry` and the Svelte typechecks on the merged tree;
- every changed React file with its Svelte counterpart (from `scripts/upstream-report.ts`).

To process one:

1. Merge it, resolving conflicts if the workflow reported any. Upstream files should merge as-is; conflicts usually come from `pnpm-lock.yaml` (re-run `pnpm install`) or `scripts/presets.ts` / `scripts/registry/build.ts`, which this fork extends.
2. For each file under **Mirror in the Svelte port**, apply the same change to its counterpart. **No Svelte counterpart found** means a new or renamed React file: port it.
3. Under **Shared presets and CSS**: the Svelte components use the same slots and CSS, so check that new or renamed `ec-*` slots and `rte-*` / `block-editor-*` / `ext-*` hooks match.
4. Run `pnpm build:registry` and commit `apps/web/public/r/svelte/`. CI fails when the committed registry is out of date.
5. Check in a browser: `pnpm --filter @editorcn/<package>-svelte playground`.

Run the report locally at any time:

```bash
git fetch upstream main   # remote: https://github.com/shadcn-labs/editorcn.git
node scripts/upstream-report.ts main upstream/main
```

## Porting conventions

- Keep the React file layout: `foo.tsx` becomes `foo.svelte`, framework-free `.ts` files are copied as they are, and hook classes, `data-*` and aria attributes stay identical so upstream CSS applies.
- Put preset slots (`ec-*`) only in `.svelte` files. The preprocessor does not touch `.ts` files.
- Under `/primitives/`, slots get bits-ui's `data-[state=open]:` form. Elsewhere `data-open:` stays, and components set `data-open` themselves, as in React.
- Tiptap reports an editor without a mounted view as `isDestroyed`. Register plugins through `useMountedEditor` + `registerPlugin` (`core/editor.svelte.ts`). Do not gate on `isDestroyed`.
- Editor events fire synchronously inside other effects, so wrap state writes in their handlers in `untrack`.
- Components Tiptap renders outside the tree (node views, suggestion popups) are mounted with `mount()`. They get the editor's contexts from the registry in `core/editor-contexts.ts`.
- Templates import other items through their packages (`@editorcn/editor-svelte`, `@editorcn/extensions-svelte/<name>`, `@editorcn/static-renderer-svelte`, each with `/style.css`) and shadcn-svelte components through `$lib/components/ui/<name>/index.js` and `$lib/utils.js`. The registry build rewrites these to the CLI's `$COMPONENTS$`, `$UI$` and `$UTILS$` placeholders and adds the registry dependencies. Never import across template folders.
- bits-ui passes element refs as attachments under symbol keys, so merge props with `mergeProps` (`ui/merge-props.ts`), which keeps them.
