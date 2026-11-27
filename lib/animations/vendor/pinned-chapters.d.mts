import type { reduced, scrub } from "./helpers.mjs";
export interface AnimationControls {
  destroy?: () => void;
}
/** The vendor initializer returns an empty object when markup is incomplete. */
export default function initializePinnedChapters(
  root: HTMLElement,
  options: Record<string, unknown>,
  helpers: { reduced: typeof reduced; scrub: typeof scrub },
): AnimationControls;
