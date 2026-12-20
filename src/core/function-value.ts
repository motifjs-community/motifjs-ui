import { ComponentBase, type Bind } from '@motifx/core';

/** The functions without parameters found to be a template or a factory: what they give is a component. */
const makers = new WeakSet<() => unknown>();

/**
 * For props whose value is itself a function, such as a field reader or a template. A function that
 * takes arguments is the value, and one without arguments is a getter, tracked like any other, unless it
 * gives a component: then it makes one and is the value itself (`() => <Header />`).
 */
export function functionValue<F>(value: Bind<F>): Bind<F> {
  if (typeof value !== 'function') return value;
  return value.length > 0 ? () => value as F : () => functionOf(value as () => F);
}

/** What such a prop holds now: `value` itself, or what it gives when it is a getter (see {@link functionValue}). */
export function functionOf<F>(value: Bind<F>): F {
  if (typeof value !== 'function' || value.length > 0) return value as F;
  const given = value as () => F;
  if (makers.has(given)) return given as F;
  const result = given();
  if (!(result instanceof ComponentBase)) return result;
  // Made only to find out: it is asked once, then known.
  makers.add(given);
  void result.dispose({ skipLeaveTransition: true });
  return given as F;
}
