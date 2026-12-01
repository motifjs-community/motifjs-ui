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
  /** The height of the text area, as a CSS length; longer content scrolls. The default is to grow with the content. */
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
}
