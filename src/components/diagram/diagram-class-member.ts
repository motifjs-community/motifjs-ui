/** A field or a method of a class node. */
export interface DiagramClassMember {
  /** Its name; a method's with its parameters, such as `area()` or `scale(by: number)`. */
  name: string;
  /** Its type, or what a method returns: shown after a colon. */
  type?: string;
  /** Who sees it, shown before it: `+` public, `-` private, `#` protected, `~` package. Default: none shown. */
  visibility?: 'public' | 'private' | 'protected' | 'package';
  /** A member of the class rather than of each object: underlined. */
  static?: boolean;
  /** Abstract: slanted. */
  abstract?: boolean;
}
