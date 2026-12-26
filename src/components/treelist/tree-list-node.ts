/** A row of a `TreeList` and where it stands in the tree (`getNode`). */
export interface TreeListNode<T> {
  readonly key: unknown;
  readonly row: T;
  /** 0 for a root. */
  readonly level: number;
  /** The key of the row above it; `null` for a root. */
  readonly parentKey: unknown;
  /** The keys of the rows right below it, in order. */
  readonly childKeys: readonly unknown[];
  /** It has rows below it, or they are still to load and may be there. */
  readonly hasChildren: boolean;
  /** Whether the rows below it show. */
  readonly expanded: boolean;
}
