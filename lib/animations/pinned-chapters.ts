import initializePinnedChapters from "./vendor/pinned-chapters.mjs";
import * as helpers from "./vendor/helpers.mjs";

export interface AnimationControls {
  destroy(): void;
}

const mounts = new WeakMap<HTMLElement, AnimationControls>();

/** Import from a client effect: the vendor moves figures only after hydration. */
export function mountPinnedChapters(root: HTMLElement): AnimationControls {
  const current = mounts.get(root);
  if (current) return current;

  // Retain the exact React-owned nodes, including text, for cleanup/remounts.
  const paragraphs = Array.from(
    root.querySelectorAll(".mo-pc__step p"),
    (p) => ({
      element: p,
      children: Array.from(p.childNodes),
    }),
  );
  const previousHold = root.style.getPropertyValue("--mo-hold");
  const previousPriority = root.style.getPropertyPriority("--mo-hold");
  const instance = initializePinnedChapters(
    root,
    {},
    {
      reduced: helpers.still,
      scrub: helpers.scrub,
    },
  );

  root.dataset.momentMounted = "1";
  const stillReason = helpers.stillWhy();
  if (stillReason) root.dataset.momentStill = stillReason;
  document.documentElement.classList.add("mo-js", "mo-safe");
  document.documentElement.dataset.momentsReady = "1";

  let destroyed = false;
  const controls: AnimationControls = {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      instance.destroy?.();
      for (const { element, children } of paragraphs) {
        element.replaceChildren(...children);
      }
      if (previousHold) {
        root.style.setProperty("--mo-hold", previousHold, previousPriority);
      } else {
        root.style.removeProperty("--mo-hold");
      }
      delete root.dataset.momentMounted;
      delete root.dataset.momentStill;
      document.documentElement.dataset.momentsReady = "0";
      mounts.delete(root);
    },
  };
  mounts.set(root, controls);
  return controls;
}
