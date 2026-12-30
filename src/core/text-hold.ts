import type { ComponentBase } from '@motifx/core';
import { windowOf } from './page-documents';

/** The parts being dragged in each document, and what ends their hold. */
const holds = new WeakMap<Document, { parts: Set<ComponentBase>; stop: () => void }>();
/** The document each dragged part holds. */
const docs = new WeakMap<ComponentBase, Document>();

/**
 * While a drag runs, no text is selected in its page. A part whose text can be selected (`--mx-text-select: text`)
 * starts a selection on the press, before the press is known to be a drag: when the drag of `part` starts (`on`), that
 * selection is dropped, and until it ends a cancelled `selectstart` keeps the pointer from selecting anything it
 * passes: with no selection left, the browser asks again (`selectstart`) at its next move. No style does it: a
 * `user-select` on the page's root has the browser work out the style of every element again as each drag starts and
 * ends. Called with the drag's own state, as its mark is: again with the same value changes nothing, and drags at once
 * end the hold with the last. Letting go of the pointer ends every hold of the page too, so a part taken away mid-drag
 * does not keep it. Inputs and editors keep their own selection.
 */
export function holdText(part: ComponentBase, on: boolean): void {
  if (!on) {
    const doc = docs.get(part);
    if (!doc) return;
    docs.delete(part);
    const held = holds.get(doc);
    held?.parts.delete(part);
    if (held && !held.parts.size) held.stop();
    return;
  }
  if (docs.has(part)) return;
  const doc = windowOf(part)?.document ?? (typeof document === 'undefined' ? null : document);
  if (!doc) return;
  // The caret the press put down goes too: while there is one, the browser takes the selection for begun and goes on with
  // it without asking. The caret of a field that has focus is that field's.
  const selection = doc.getSelection();
  if (selection?.rangeCount && !insideField(selection.anchorNode) && !(selection.isCollapsed && insideField(doc.activeElement))) selection.removeAllRanges();
  let held = holds.get(doc);
  if (!held) {
    const quiet = (e: Event) => {
      if (!insideField(e.target as Node | null)) e.preventDefault();
    };
    const parts = new Set<ComponentBase>();
    const stop = () => {
      doc.removeEventListener('selectstart', quiet, true);
      doc.removeEventListener('pointerup', stop, true);
      doc.removeEventListener('pointercancel', stop, true);
      for (const p of parts) docs.delete(p);
      holds.delete(doc);
    };
    doc.addEventListener('selectstart', quiet, true);
    doc.addEventListener('pointerup', stop, true);
    doc.addEventListener('pointercancel', stop, true);
    held = { parts, stop };
    holds.set(doc, held);
  }
  held.parts.add(part);
  docs.set(part, doc);
}

/** Whether a node is in an input, a text area or an editor, whose selection is its own. */
function insideField(node: Node | null): boolean {
  const el = node && (node.nodeType === 1 ? (node as Element) : node.parentElement);
  return !!el?.closest('input, textarea, [contenteditable]:not([contenteditable="false"])');
}
