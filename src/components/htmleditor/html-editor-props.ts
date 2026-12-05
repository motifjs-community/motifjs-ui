import type { Bind } from '@motifx/core';
import type { FieldProps } from '../../parts/field/field-props';

/**
 * Props of `HtmlEditor`: the shared `FieldProps<string>` plus its own. The value is HTML: what the editor writes
 * (see the docs for the elements it keeps), `''` when it is empty. Each prop is also a settable, reactive property.
 */
export interface HtmlEditorProps extends FieldProps<string> {
  /** Shows the toolbar above the text. The default is `true`. */
  toolbar?: Bind<boolean>;
  /**
   * Shows the commands in a ribbon instead of the toolbar: tabs of groups (Home, Insert, View, and Table while the
   * caret is in a table). The default is `false`.
   */
  ribbon?: Bind<boolean>;
  /**
   * The height, as CSS writes one. A length (`'20rem'`) is the text area's: longer content scrolls in it. A percentage
   * (`'100%'`) is a share of the place the editor stands in, and the whole field takes it: with `'100%'` the editor
   * fills a place that has a height, its text area taking what the label, the bar and the message leave. The default
   * is to grow with the content.
   */
  height?: Bind<string>;
  /** The least height of the text area, as a CSS length. The default comes from the design language. */
  minHeight?: Bind<string>;
  /** Shown while the editor is empty. */
  placeholder?: Bind<string>;
  /** Shows the HTML itself to edit as text, instead of the formatted text. The default is `false`. */
  sourceView?: Bind<boolean>;
  /** Lets the browser check the spelling. The default is `true`. */
  spellcheck?: Bind<boolean>;
  /**
   * Keeps an image file the user pastes, drops or picks (uploads it) and gives the address it is shown from. Without
   * it, such an image goes into the HTML as a `data:` address when `dataImages` allows it.
   */
  uploadImage?: (file: File) => Promise<string>;
  /** Accepts images as `data:` addresses (a pasted screenshot, a picked file without `uploadImage`). The default is `true`. */
  dataImages?: Bind<boolean>;
  /**
   * Keeps the color, the background color, the font and the size of text, and shows their commands. With `false` the
   * editor drops them from any HTML it is given (a value, a paste) and has no such commands. The default is `true`.
   */
  textStyles?: Bind<boolean>;
  /**
   * On a dark theme, shows a color of the text that would not read on the dark background lighter, its hue kept, and
   * the text on a highlight or a filled cell in a color that reads on it. Only the page shows them so: the HTML keeps
   * every color as written. With `false` the colors show as written. The default is `true`.
   */
  adaptColors?: Bind<boolean>;
  /**
   * Writes the size, the fill, the place and the spacing of tables and cells as the old attributes too (`width`,
   * `height`, `bgcolor`, `align`, `cellspacing`, `valign`), beside their `style`: for HTML that a mail program taking
   * little CSS draws. For the HTML written after it is set. The default is `false`.
   */
  tableAttributes?: Bind<boolean>;
  /**
   * The fonts the font list offers: font family lists as CSS writes them (`'Georgia, serif'`), each shown by its
   * first name. The default is a list of fonts most systems have. Text keeps a font that is not in the list.
   */
  fonts?: Bind<readonly string[]>;
  /** The sizes the size list offers, as CSS font sizes (`'12pt'`, `'16px'`). The default runs from `8pt` to `72pt`. */
  fontSizes?: Bind<readonly string[]>;
  /** The colors the color dialog offers to choose with one press. The default is a row of greys and a row of hues. */
  colors?: Bind<readonly string[]>;
}
