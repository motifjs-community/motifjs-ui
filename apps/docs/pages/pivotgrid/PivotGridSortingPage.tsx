import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import FilterItems from './examples/FilterItems';
import Filtering from './examples/Filtering';
import OwnOrder from './examples/OwnOrder';
import Sorting from './examples/Sorting';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridSortingPage() {
  return (
    <>
      <p class="lead">
        <Rich text="Members stand in the order of their values, their texts, a function of the app's or a data field's totals, and a pivot sums up only the rows its fields keep: given from code, or chosen by the user in a field's header filter." />
      </p>

      <Section anchor="sorting" title="Order of members">
        <p>
          <Rich text="Members are ordered by their values (`sortBy: 'value'`, the default: months from January), by their texts (`sortBy: 'text'`), or by a data field's grand total (`sortBySummaryField`: the data field's `name`, `title`, `field` or place among the data fields). With `sortBySummaryPath` as well, they are ordered by their values in one member of the other axis instead, named by its keys from the top level down (`['Tea']`); the pivot's menu sets both from a row or column header. `sortOrder: 'desc'` turns any of them around; members with the same total keep their order." />
        </p>
        <Example files={code('Sorting.tsx', 'sales.ts')} stack>
          <Sorting />
        </Example>
      </Section>

      <Section anchor="compare" title="An order of your own">
        <p>
          <Rich text="`compare` orders a row or column field's members by their keys with a function of your own, as `Array.sort` takes one: sizes from small to large, the stages of a process, the months of a fiscal year. It comes in place of `sortBy`; `sortOrder: 'desc'` turns it around, `sortBySummaryField` comes before it, and members without a value stay last. It orders the members in the browser, a server's too, but not where the pivot is [read in parts](/pivotgrid/remote#whole), and the header filter lists them in its order." />
        </p>
        <Example files={code('OwnOrder.tsx', 'sales.ts')} stack>
          <OwnOrder />
        </Example>
      </Section>

      <Section anchor="user" title="Sorting from the table">
        <p>
          <Rich text="Pressing a row or column field's chip in the [field panel](/pivotgrid/panel#panel), or Enter on it, turns its order around, and the chip's menu sorts it either way. The [context menu](/pivotgrid/layout#menu) of a member's header sorts each field of the other axis by the values of its row or column, and that of a data field's title by that data field. Each sets the field's `sortOrder`, `sortBySummaryField` and `sortBySummaryPath` as `fieldOption` does, so `state` keeps it and `onFieldsChanged` tells it. A field's `allowSorting: false` keeps its order." />
        </p>
      </Section>

      <Section anchor="filtering" title="Filtering">
        <p>
          <Rich text="`filterValues` keeps the rows with those values of the field (`filterType: 'include'`, the default) or every row but those (`'exclude'`); `null` stands for empty values. It applies in every area, and to a field read with `value`. A field grouped by an interval keeps members: a value is a member of its first level (`2025`, a year) and a list a member from the first level down (`[2024, 1]`, the first quarter of 2024). A filter expression among the values (`data.where('amount', '>', 400)`) counts the rows it passes as one of them. A `dataSource`'s own filter applies first." />
        </p>
        <Example files={code('Filtering.tsx', 'sales.ts')} stack>
          <Filtering />
        </Example>
      </Section>

      <Section anchor="header-filter" title="Header filter">
        <p>
          <Rich text="The funnel in a chip, or “Filter values” in its menu, opens the field's header filter: its values over every row of the source, each with its rows, a search box and “Select all”. The values chosen become the field's `filterValues`; choosing every value and then leaving some out keeps every value but those (`filterType: 'exclude'`), so values that come later are kept too. A field grouped in more than one level (`['year', 'quarter']`) shows a tree, and a member is kept from the first level down. The values come from the data layer: in the browser for rows in memory, from the server where the adapter computes pivots. A field's `allowFiltering: false` offers no filter." />
        </p>
      </Section>

      <Section anchor="items" title="Entries of your own">
        <p>
          <Rich text="`headerFilterItems` gives a field's header filter entries of its own in place of its members: `{ text, value }`, where a value is a member as `filterValues` takes it (`'Marmara'`, `2025`, `[2024, 1]`) or a filter expression over any field of the rows (`data.where('amount', '<', 100)`). A function returns them at each opening, and its `values()` gives the members the list would show, with their texts and rows, to add entries to or to pick from. The entries chosen become `filterValues`. They need not cover every row, so choosing every entry keeps the rows of those entries alone. An entry without `text` reads as its member does." />
        </p>
        <Example files={code('FilterItems.tsx', 'sales.ts')} stack>
          <FilterItems />
        </Example>
      </Section>

      <Section anchor="server" title="On a server">
        <p>
          <Rich text="With rows in memory, the browser does it all. With an adapter that computes pivots (OData with `aggregation`, REST with `pivot`), the server orders the members by their values (each level's `dir`) and keeps the rows: the values of a field as a filter, the members of a field grouped by an interval as `keep`, and filter expressions with either. The order by text, by `compare` and by a data field's totals is the browser's, over the members the server sent; read in parts, the server orders by data fields too, and an order by text or by `compare` is not used. A header filter asks the server for the members of its field alone. A field read with `value` or a custom summary makes the pivot load the rows and group them in memory, and so does an interval the service cannot compute (OData has no day of the week)." />
        </p>
      </Section>
    </>
  );
}
