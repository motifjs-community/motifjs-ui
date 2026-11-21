import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import FieldChooser from './examples/FieldChooser';
import FieldPanel from './examples/FieldPanel';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridPanelPage() {
  return (
    <>
      <p class="lead">
        <Rich text="The user arranges the fields: in the field panel over the table, where each kind of field has an area of chips. What the user changes is laid over `fields`; `arrangedFields` reads it, `fieldOption` reads and writes it from code, and `onFieldsChanged` tells every change." />
      </p>

      <Section anchor="panel" title="Field panel">
        <p>
          <Rich text="`fieldPanel: { visible: true }` shows the panel: the filter, data, column and row fields, each area with its chips in order (`showFilterFields`, `showDataFields`, `showColumnFields` and `showRowFields` hide one). A chip is dragged to another area or along its own; pressing a row or column field's chip turns the order of its members around. `allowFieldDragging: false` keeps every chip in place, and a field's `allowDragging: false` or `allowSorting: false` its own." />
        </p>
        <Example files={code('FieldPanel.tsx', 'sales.ts')} stack>
          <FieldPanel />
        </Example>
      </Section>

      <Section anchor="filter" title="Header filter">
        <p>
          <Rich text="The funnel in a chip, or “Filter values” in its menu, opens the field's header filter: its values over every row of the source, each with its rows, a search box and “Select all”. The values chosen become the field's `filterValues`; choosing every value and then leaving some out keeps every value but those (`filterType: 'exclude'`), so values that come later are kept too. A field grouped in more than one level (`['year', 'quarter']`) shows a tree, and a member is kept from the first level down. The values come from the data layer: in the browser for rows in memory, from the server where the adapter computes pivots. A field's `allowFiltering: false` offers no filter." />
        </p>
      </Section>

      <Section anchor="chooser" title="Field chooser">
        <p>
          <Rich text="The field chooser is a window with every field in a list that searches, each checked while it is in an area, beside the four areas (`layout: 'side'`, the default) or over them (`'stacked'`). A field checked in takes the area it was given, else the data fields when it sums up its rows, else the row fields; unchecked, it leaves every area. In the areas, chips move and filter as in the field panel. Changes apply at once (`applyChangesMode: 'instantly'`), or with OK (`'onDemand'`), and Cancel, Escape or the close button leave the pivot as it was. The panel's button opens it, and so does `openFieldChooser()`; `fieldChooser: { enabled: false }` offers none." />
        </p>
        <Example files={code('FieldChooser.tsx', 'sales.ts')} stack>
          <FieldChooser />
        </Example>
      </Section>

      <Section anchor="keyboard" title="From the keys">
        <p>
          <Rich text="The chips are one Tab stop; the arrow keys go from chip to chip across the areas, and Home and End to the first and the last. Enter or Space turns the order around, Shift and Left or Right moves the chip along its area, and Delete takes the field out. Alt and Down, Shift and F10 or the menu key open the chip's menu, which sorts, opens the header filter, moves the field to another area, earlier or later, or takes it out. Every move is announced." />
        </p>
      </Section>

      <Section anchor="code" title="Arranging from code">
        <p>
          <Rich text="`fieldOption(field)` returns a copy of a field as arranged, `fieldOption(field, name)` one of its options, and `fieldOption(field, name, value)` or `fieldOption(field, { … })` changes them the way the user's changes are kept. A field is named by its place in `fields`, its `name`, its `field` or its `title`; two fields of one `field` take a `name`. A new `fields` list drops what was changed. Options that only lay the result out (`sortBy`, `sortBySummaryField`, `title`, `format`, `width`, `showTotals`) lay it out again without a load; the others load it again. An axis keeps its open members on the levels it keeps from the top." />
        </p>
      </Section>
    </>
  );
}
