/** HTML read into plain objects (`core/editing` `readHtml`): what the document model is built from, with no DOM in it. */

/** An element: its tag in lower case, its attributes as written, its children. */
export interface HtmlElement {
  readonly tag: string;
  readonly attrs: Readonly<Record<string, string>>;
  readonly children: readonly HtmlNode[];
}

/** An element, or a text (entities already decoded). */
export type HtmlNode = HtmlElement | string;
