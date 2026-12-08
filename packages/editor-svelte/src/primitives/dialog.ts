import { Dialog as DialogPrimitive } from "bits-ui";

import DialogClose from "./dialog-close.svelte";
import DialogContent from "./dialog-content.svelte";
import DialogDescription from "./dialog-description.svelte";
import DialogFooter from "./dialog-footer.svelte";
import DialogHeader from "./dialog-header.svelte";
import DialogOverlay from "./dialog-overlay.svelte";
import DialogTitle from "./dialog-title.svelte";
import DialogTrigger from "./dialog-trigger.svelte";

// `Dialog` and `DialogPortal` render no element of their own, so they are
// bits-ui's. Pass `child` to `DialogTrigger` and `DialogClose` to render them
// as another element, like `render` in React.
const Dialog = DialogPrimitive.Root;
const DialogPortal = DialogPrimitive.Portal;

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
