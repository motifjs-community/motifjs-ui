import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Selection from './examples/Selection';
import State from './examples/State';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridStatePage() {
  return (
    <>
      <p class="lead">
        <Rich text="What the user arranges and opens, kept in the browser or saved and given back from code, and the cells the user selects and copies to a spreadsheet." />
      </p>

      <Section anchor="state" title="Keeping what the user arranged">
        <p>
          <Rich text="`state` reads what the user arranged: each field's area, place, order (`sortOrder`, `sortBySummaryField`, `sortBySummaryPath`) and filter (`filterValues`, `filterType`) changed over `fields`, by the field's `name`, `field`, `title` or place, and the members opened or closed on each axis, one by one, a level whole or every one. It is plain data: store it anywhere and assign it back, and the pivot starts again from `fields` with it. The `state` prop gives one at first. Other options changed with `fieldOption` (a title, a format) are not part of it." />
        </p>
        <p>
          <Rich text="`layoutKey` keeps the state in the browser's `localStorage` under that name, written on every change, and a pivot made again with the same name takes it back over the `state` prop; `layoutStorage` keeps it in `sessionStorage` or a store of your own. Dates among filter values and member keys come back as dates. Storage that is full or blocked keeps nothing and fails nothing. `resetState()` goes back to `fields` and to the members as their fields open them, and forgets what was kept. A new `fields` list is the app's word: what the user arranged is dropped, and what was kept is not laid over it." />
        </p>
        <Example files={code('State.tsx', 'sales.ts')} stack>
          <State />
        </Example>
      </Section>

      <Section anchor="selection" title="Selecting and copying cells">
        <p>
          <Rich text="`cellSelection` lets the user select data cells: one range (`'single'`) or several (`'multiple'`, a press with Ctrl adds one); the default is `'none'`. A press starts a range, a press with Shift runs it to the cell pressed, and the pointer held down draws it, the table scrolling at its edges. Shift with the arrows, Home, End, Page Up and Page Down runs it from the keys among the data cells, Ctrl+A selects every data cell, and Escape or a move without Shift clears the ranges. A range stays on its cells through a new layout and leaves once a corner is gone." />
        </p>
        <p>
          <Rich text="`cellRanges` reads the ranges by their cells' members (`rowPath`, `columnPath`, their kinds and the data field) and takes them from code; `selectCells(from, to, add)` and `clearCellSelection()` do it cell by cell, `selectedCells` gives the cells as `onCellClick` has them, and `onCellSelectionChanged` tells every change. Ctrl+C, or `copy()`, puts the cells of the ranges on the clipboard under the names of their columns and beside those of their rows (a cell outside every range left empty), as tab-separated text and an HTML table that spreadsheets paste as a table; without ranges it copies the active cell's text. `onCopying` can change the text or cancel, and each copy is announced." />
        </p>
        <Example files={code('Selection.tsx', 'sales.ts')} stack>
          <Selection />
        </Example>
      </Section>
    </>
  );
}
