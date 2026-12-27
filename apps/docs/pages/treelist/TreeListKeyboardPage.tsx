import { ApiTable, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import RightToLeft from './examples/RightToLeft';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const KEYS = [
  ['Tab', 'Moves into the list, to the cell that was active last, and out of it: the list is one Tab stop.'],
  ['Up, Down', 'Move to the row above or below, in the order the rows show.'],
  ['Right', 'In the tree column: opens a closed row, or moves to the first row below an open one. On a row whose rows below failed to load, tries again. In the other columns, moves to the next cell. On right-to-left pages, use Left.'],
  ['Left', 'In the tree column: closes an open row, or moves to the row above it, its parent. In the other columns, moves to the cell before. On right-to-left pages, use Right.'],
  ['*', 'Opens the row and every row beside it.'],
  ['Home, End', 'Move to the first or the last cell of the row.'],
  ['Ctrl+Home, Ctrl+End', 'Move to the first or the last row that shows.'],
  ['PageUp, PageDown', 'Move a screen of rows up or down.'],
  ['Space, Shift+Space', 'With `selection`, select or deselect the row; with `recursiveSelection`, every row below it too.'],
  ['Enter, F2', 'Edit the cell, as in a DataGrid. A cell that shows a summary of the rows below (`nodeSummary`) is not edited.'],
  ['Ctrl+Shift+Up, Ctrl+Shift+Down', 'With `rowDragging`: move the row a place up or down among the rows beside it (`moveUpKeys`, `moveDownKeys`).'],
  ['Alt+Shift+Right, Alt+Shift+Left', 'With `rowDragging`: move the row below the row before it, or out beside its parent, right after it. On right-to-left pages, the other way round.'],
  ['Other keys', 'As in a DataGrid: see [its keys](/datagrid/api#keyboard).'],
];

const A11Y = [
  ['Pattern', '`role="treegrid"`, named by `label`. The header and the rows are rows of the treegrid, and every cell has `aria-colindex`.'],
  ['Rows', '`aria-level`, `aria-setsize` and `aria-posinset` give where a row stands among the rows beside it, and `aria-expanded` whether a row with rows below it is open.'],
  ['Arrow', 'Hidden from assistive technology: the row\'s `aria-expanded` and the keys do its work.'],
  ['One Tab stop', 'Only the active cell is in the Tab order. It stays drawn while it scrolls out of view, so the focus is never lost.'],
  ['Loading', 'A row whose rows below are loading has `aria-busy="true"`. A failure is announced, and Right or the arrow tries again.'],
  ['Selection', 'With `selection: \'multiple\'`, the treegrid is `aria-multiselectable`. A row with only some rows below it selected has a check box with `aria-checked="mixed"`.'],
  ['Moving', 'A move, by dragging or with the keys, is announced: “Row moved to level 2, position 3 of 5”. A key move that cannot be made says why.'],
  ['Deleting', 'With `deleteMode: \'restrict\'`, a row with rows below it is not deleted, and that is announced.'],
  ['Summaries', 'A cell that shows a summary of the rows below its row is read only, and its text is the summary.'],
];

export default function TreeListKeyboardPage() {
  return (
    <>
      <p class="lead">
        <Rich text="The list is one Tab stop. In the tree column, Right and Left open and close rows and move between a row and its parent; every move of a row by dragging has keys too. Each row says its level and its place, and every string comes from the kit's language." />
      </p>

      <Section anchor="keyboard" title="Keyboard">
        <ApiTable head={['Key', 'Description']} rows={KEYS} />
      </Section>

      <Section anchor="a11y" title="Accessibility">
        <ApiTable head={['Topic', 'Details']} rows={A11Y} />
      </Section>

      <Section anchor="i18n" title="Localization">
        <p>
          <Rich text="The list's strings come from `uiLocale.strings`, as a DataGrid's, or from its own `texts`. Its own are `gridAddChildRow` (the `addChild` action), `gridDeleteHasChildren`, `gridTreeRowMoved`, `gridTreeRowNoIndent` and `gridTreeRowNoOutdent`; a row whose rows below failed to load uses `loadFailed` and `retry`." />
        </p>
      </Section>

      <Section anchor="rtl" title="Right to left">
        <p>
          <Rich text={'On a right-to-left page or inside an element with `dir="rtl"`, the indent and the arrows are mirrored, Left opens a row and Right closes it, and Alt+Shift+Left moves a row in.'} />
        </p>
        <Example files={code('RightToLeft.tsx', 'staff.ts')} stack>
          <RightToLeft />
        </Example>
      </Section>
    </>
  );
}
