const WIDGET_SCRIPT_URL = "https://platform.twitter.com/widgets.js";
const SCRIPT_LOAD_TIMEOUT_MS = 8000;
const READY_POLL_INTERVAL_MS = 50;

declare global {
  interface Window {
    twttr?: {
      widgets?: {
        createTweet: (
          tweetId: string,
          container: HTMLElement
        ) => Promise<unknown>;
      };
    };
  }
}

let twitterScriptPromise: Promise<void> | null = null;

/** Loads X's widgets script once and resolves when `twttr.widgets` is ready. */
export const loadTwitterScript = (): Promise<void> => {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  if (window.twttr?.widgets) {
    return Promise.resolve();
  }
  if (twitterScriptPromise) {
    return twitterScriptPromise;
  }

  // oxlint-disable-next-line promise/avoid-new
  twitterScriptPromise = new Promise<void>((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>(
      `script[src="${WIDGET_SCRIPT_URL}"]`
    );
    const isNewScript = !script;
    if (!script) {
      script = document.createElement("script");
      script.src = WIDGET_SCRIPT_URL;
      script.async = true;
      document.body.append(script);
    }

    let settled = false;
    const timers: {
      poll?: ReturnType<typeof setInterval>;
      timeout?: ReturnType<typeof setTimeout>;
    } = {};

    const cleanup = () => {
      clearInterval(timers.poll);
      clearTimeout(timers.timeout);
    };

    const succeed = () => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      resolve();
    };

    const fail = () => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      twitterScriptPromise = null;
      reject(new Error("Failed to load Twitter widgets script"));
    };

    if (window.twttr?.widgets) {
      succeed();
      return;
    }

    timers.poll = setInterval(() => {
      if (window.twttr?.widgets) {
        succeed();
      }
    }, READY_POLL_INTERVAL_MS);

    timers.timeout = setTimeout(fail, SCRIPT_LOAD_TIMEOUT_MS);

    if (isNewScript) {
      script.addEventListener(
        "load",
        () => {
          if (window.twttr?.widgets) {
            succeed();
          }
          // If widgets isn't attached yet, the poll above will pick it up.
        },
        { once: true }
      );
    }

    script.addEventListener("error", fail, { once: true });
  });

  return twitterScriptPromise;
};
