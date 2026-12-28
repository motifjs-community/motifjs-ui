import { createSignal } from '@motifx/core';
import { validateTargets } from './validate-targets';
import type { ValidationResult } from './validation-result';
import type { ValidationTarget } from './validation-target';

/**
 * Fields validated together, such as the fields of one form.
 *
 * @example
 * const group = new ValidationGroup();
 * <TextBox label="Name" required validationGroup={group} />
 * <Button text="Save" onclick={async () => (await group.validate()).valid && this.save()} />
 */
export class ValidationGroup {
  private readonly members = new Set<ValidationTarget>();
  private readonly version = createSignal(0);

  /** Adds a member. Returns a function that removes it. */
  add(target: ValidationTarget): () => void {
    this.members.add(target);
    this.changed();
    return () => this.remove(target);
  }

  remove(target: ValidationTarget): void {
    if (this.members.delete(target)) this.changed();
  }

  get targets(): readonly ValidationTarget[] {
    void this.version.value;
    return [...this.members];
  }

  get isValid(): boolean {
    return this.targets.every((target) => target.isValid);
  }

  /**
   * Validates every member. The first invalid member receives focus unless `focus` is `false`, or the user moved focus
   * somewhere else while an async rule was checking.
   */
  validate(options: { focus?: boolean } = {}): Promise<ValidationResult> {
    return validateTargets(this.targets, options.focus !== false);
  }

  reset(): void {
    for (const target of this.members) target.resetValidation();
  }

  private changed(): void {
    this.version.value = this.version.peek() + 1;
  }
}
