/**
 * What an `HtmlEditor` offers where the app gives nothing else: the fonts and the sizes of its lists and the colors
 * of its color dialog. The fonts are ones the systems people read mail on have, each with what stands in for it.
 */

/** The fonts of the font list: font family lists, as CSS writes them. The list shows each by its first name. */
export const DEFAULT_FONTS: readonly string[] = [
  'Arial, Helvetica, sans-serif',
  "'Courier New', Courier, monospace",
  'Georgia, serif',
  'Tahoma, Geneva, sans-serif',
  "'Times New Roman', Times, serif",
  "'Trebuchet MS', Helvetica, sans-serif",
  'Verdana, Geneva, sans-serif',
];

/** The sizes of the size list, in points: the unit mail and documents write sizes in. */
export const DEFAULT_FONT_SIZES: readonly string[] = ['8pt', '9pt', '10pt', '11pt', '12pt', '14pt', '16pt', '18pt', '20pt', '24pt', '28pt', '36pt', '48pt', '72pt'];

/** The colors of the color dialog: greys from black to white, then the hues. */
export const DEFAULT_COLORS: readonly string[] = [
  '#000000',
  '#434343',
  '#666666',
  '#999999',
  '#cccccc',
  '#efefef',
  '#ffffff',
  '#c00000',
  '#e03131',
  '#f08c00',
  '#ffd43b',
  '#ffff00',
  '#2f9e44',
  '#0c8599',
  '#1971c2',
  '#3b5bdb',
  '#7048e8',
  '#c2255c',
];
