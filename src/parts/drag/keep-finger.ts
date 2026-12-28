import type { ComponentBase } from '@motifx/core';

/**
 * Keeps the page from scrolling under a finger while `dragging` says it drags something of `part`; until then the
 * finger scrolls. A phone decides when the finger lands whether the page may scroll at once, by whether the place has a
 * touchmove listener that can stop it, so it listens from the start. Returns what stops it.
 */
export function keepFinger(part: ComponentBase, dragging: () => boolean): () => void {
  const move = (_: ComponentBase, e: TouchEvent | undefined) => {
    if (e?.cancelable && dragging()) e.preventDefault();
  };
  void part.motif.on('touchmove', move);
  return () => void part.motif.off('touchmove', move);
}

/**
 * The same for a drag that may draw anew what was pressed: a finger's moves go to the place it landed on (`e`, its
 * press) to the end, also once that is out of the page, and then no part around it hears them. Returns what stops it.
 */
export function keepPress(e: PointerEvent, dragging: () => boolean): () => void {
  const pressed = e.target;
  const move = (ev: Event) => {
    if (ev.cancelable && dragging()) ev.preventDefault();
  };
  pressed?.addEventListener('touchmove', move, { passive: false });
  return () => pressed?.removeEventListener('touchmove', move);
}
