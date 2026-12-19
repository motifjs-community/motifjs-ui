import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { slowAdapterFile } from '../../shared/slow-adapter-file';
import { sources } from '../../shared/sources';
import Customers from './examples/Customers';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function GridLookupPage() {
  return (
    <>
      <p class="lead">
        <Rich text="Selects one row of a DataGrid that opens on a popup, for lists that one search box cannot narrow down: the filter row, the header filters and sorting work on every column. The field shows the text of the selected row and works as in [DropDown](/dropdown)." />
      </p>

      <Section anchor="import" title="Import">
        <Code
          code={`
import { GridLookup } from '@motifx-community/ui';
`}
        />
      </Section>

      <Section anchor="usage" title="Filtering by several columns">
        <p>
          <Rich text="`columns` are the columns of [DataGrid](/datagrid). Type on the field and the popup opens with the text in the first filter box; Tab goes on to the next one. The filters are cleared each time the popup opens, and the sort stays." />
        </p>
        <Example files={[...code('Customers.tsx'), slowAdapterFile]}>
          <Customers />
        </Example>
      </Section>

      <Section anchor="choosing" title="GridLookup or Lookup">
        <p>
          <Rich text="[Lookup](/lookup) shows columns too, with one search box over them: it is the lighter choice when one text finds the row. GridLookup is for conditions on several columns, such as a city and a date range. It brings the DataGrid with it, about 115 kB compressed for an app that does not use the grid elsewhere." />
        </p>
      </Section>

      <Section anchor="data" title="Data">
        <ApiTable
          head={['Topic', 'Details']}
          rows={[
            ['Its own query', 'The grid reads a source of its own over the adapter of `dataSource`, loaded when the popup first opens. Its filters and sort never reach another grid or list on the same source, and theirs never reach it.'],
            ['Cascading fields', 'The filter and the `params` you set on `dataSource` do apply: they are read each time the popup opens.'],
            ['Values on unloaded pages', 'The text of the value is requested by key, without loading the source, as in [Lookup](/lookup#by-key). The grid opens at the top and marks the row when it comes into view.'],
            ['Items in memory', 'Give `items` instead of `dataSource`. They can be plain or reactive; after changing them in place, call `refresh()`.'],
          ]}
        />
      </Section>

      <Section anchor="keyboard" title="Keyboard">
        <ApiTable
          head={['Key', 'Action']}
          rows={[
            ['A character', 'On the field: opens the popup and types it in the first filter box.'],
            ['Down, Up, Enter, Space', 'On the field: opens the popup. In a filter box, Down goes to the rows.'],
            ['Enter, Space', 'On a row: selects it and closes the popup.'],
            ['Tab, Shift+Tab', 'Moves between the filter boxes, and leaves the popup after the last one.'],
            ['Escape, Alt+Up', 'Closes the popup and goes back to the field. A date picker or a menu open over the grid closes first.'],
            ['Escape', 'On the closed field: clears it, with `clearButton`.'],
          ]}
        />
      </Section>

      <Section anchor="accessibility" title="Accessibility">
        <p>
          <Rich text="The field is a `combobox` that opens a `dialog` named by its label, with the grid in it. Focus moves into the grid, and returns to the field when the popup closes." />
        </p>
      </Section>

      <Section anchor="api" title="API reference">
        <ApiTable
          head={['Prop', 'Type', 'Default', 'Description']}
          rows={[
            ['columns', '`Bind<readonly GridColumnItem[]>`', '`[]`', 'The columns, as in [DataGrid](/datagrid/api). New ones show the next time the popup opens.'],
            ['settings', '`GridSettingsProps`', '`{ filterRow: true, … }`', 'The settings of the grid, such as `headerFilter` or `searchPanel`. The column menu, moving and choosing columns, the row status column and the selected count are off unless you turn them on. The grid never edits, and it selects one row.'],
            ['popupWidth, popupHeight', '`Bind<string>`', '`grid-lookup.popup-width`, `grid-lookup.popup-height`', 'The size of the popup, as CSS lengths. It is never wider than the page, and at least as wide as the field (`matchWidth`).'],
            ['everything of the field', '', '', '`items`, `dataSource`, `textField`, `valueField`, `valueText`, `normalizeKey`, `placeholder`, `clearButton`, `fieldTemplate`, `matchWidth`, `onOpened`, `onClosed`, validation and more, as in [DropDown](/dropdown).'],
            ['open(search?), close()', '', '', 'Opens the popup, with `search` typed in the first filter box, and closes it. `opened` is reactive.'],
            ['grid', '`DataGrid | null`', '', 'The grid, once the popup has been opened.'],
            ['refresh()', '', '', 'Reads your items again after you changed them in place, and loads the rows of a data source again.'],
          ]}
        />
      </Section>
    </>
  );
}
