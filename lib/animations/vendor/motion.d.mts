/** Client-only exports of the unchanged vendored motion layer. */
export function init(): void;
export const refresh: typeof init;
declare const motion: { init: typeof init; refresh: typeof refresh };
export default motion;
