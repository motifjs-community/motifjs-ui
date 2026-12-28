import { compareTreeOrder } from '../../core/component-tree';
import { watchFocusMoves } from '../../core/focus-moves';
import type { ValidationResult } from './validation-result';
import type { ValidationTarget } from './validation-target';

/** In the order of the component tree, by the parts of the targets. */
function inTreeOrder(a: ValidationTarget, b: ValidationTarget): number {
  return compareTreeOrder(a.part, b.part);
}

/**
 * Validates the targets together; the first invalid one receives focus with `focus`, unless the user moved focus
 * somewhere else while an async rule was checking: keys typed there would go to another field.
 */
export async function validateTargets(targets: readonly ValidationTarget[], focus = true): Promise<ValidationResult> {
  const movedAway = focus && targets.length ? watchFocusMoves(targets[0].part) : null;
  let stays = false;
  let outcomes: boolean[];
  try {
    outcomes = await Promise.all(targets.map((target) => target.validate()));
  } finally {
    stays = !!movedAway?.();
  }
  const invalid = targets.filter((_, i) => !outcomes[i]).sort(inTreeOrder);
  if (focus && !stays) invalid.find((target) => target.focus());
  return { valid: !invalid.length, invalid };
}
