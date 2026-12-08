/**
 * How a `Toolbox` lays out its tools: `false` rows of a glyph and a text, `true` glyphs only in a grid as wide as the
 * panel (each group on new rows, the texts as tooltips), `'auto'` the grid while the panel is too narrow for the texts.
 */
export type ToolboxCompact = boolean | 'auto';
