/** Types for the unchanged, vendored browser animation helpers. */
export function reduced(): boolean;
export function phone(): boolean;
export function still(): boolean;
export function stillWhy(): "reduced" | "phone" | "";
export function inCard(element: Element | null): boolean;
export function coarse(): boolean;
export function clamp(value: number, min?: number, max?: number): number;
export function lerp(from: number, to: number, progress: number): number;
export const ease: {
  out(progress: number): number;
  quint(progress: number): number;
  expo(progress: number): number;
  inOut(progress: number): number;
  smooth(from: number, to: number, value: number): number;
};
export interface Scrubber {
  update(): void;
  destroy(): void;
}
export function scrub(
  element: Element,
  callback: (progress: number, bounds: DOMRect) => void,
  options?: { mode?: "hold" | "view"; margin?: string },
): Scrubber;
export function once(
  element: Element,
  callback: () => void,
  options?: { threshold?: number; margin?: string; rescue?: number },
): { destroy(): void };
export function split(
  element: Element,
  unit?: "words" | "chars",
): HTMLSpanElement[];
export function lines<T extends HTMLElement>(words: T[]): T[][];
export function fontsReady(timeout?: number): Promise<FontFaceSet | void>;
export interface AnimationBlock {
  el: HTMLElement | SVGElement;
  was: string;
  l: number;
  t: number;
  r: number;
  b: number;
}
export function blocks(
  root: Element,
  skip?: Element[],
): {
  list: AnimationBlock[];
  measure(): void;
  set(opacity: (block: AnimationBlock) => number): void;
  release(): void;
};
