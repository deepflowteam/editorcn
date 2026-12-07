/**
 * Copies text to the clipboard and reports `copied` for two seconds, like the
 * `useCopy` hook inside the React `view.tsx`.
 */
export const useCopy = (getText: () => string) => {
  let copied = $state(false);

  $effect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => {
      copied = false;
    }, 2000);
    return () => clearTimeout(timer);
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      copied = true;
    } catch {
      copied = false;
    }
  };

  return {
    get copied() {
      return copied;
    },
    copy,
  };
};
