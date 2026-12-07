/**
 * Port of the React view's `useSearchList`: a filterable list with a keyboard
 * selection. Call during component initialisation; bind `listRef` to the list
 * element (`bind:ref={list.listRef}` does not work on a getter, so use
 * `bind:ref={() => list.listRef, (el) => (list.listRef = el)}`).
 */
export const useSearchList = <T>(
  getAll: () => T[],
  getLabel: (item: T) => string,
  initialIndex = 0
) => {
  let query = $state("");
  let selected = $state(initialIndex);
  let activeItem = $state<HTMLElement | null>(null);
  let listRef = $state<HTMLDivElement | null>(null);
  const search = $derived(query.trim().toLowerCase());
  const items = $derived(
    getAll().filter((item) => getLabel(item).toLowerCase().includes(search))
  );

  // React's `useLayoutEffect`: runs after the DOM shows the filtered items.
  $effect(() => {
    void search;
    const item =
      listRef?.querySelectorAll<HTMLElement>(":scope > [data-dropdown-item]")[
        selected
      ] ?? null;
    activeItem = item;
    item?.scrollIntoView({ block: "nearest" });
  });

  const move = (delta: number) => {
    if (items.length > 0) {
      selected = (selected + delta + items.length) % items.length;
    }
  };

  const setSearch = (value: string) => {
    query = value;
    selected = 0;
  };

  return {
    get activeItem() {
      return items.length > 0 ? activeItem : null;
    },
    get items() {
      return items;
    },
    get listRef() {
      return listRef;
    },
    set listRef(element: HTMLDivElement | null) {
      listRef = element;
    },
    move,
    get query() {
      return query;
    },
    get selected() {
      return selected;
    },
    setSearch,
    setSelected: (index: number) => {
      selected = index;
    },
  };
};
