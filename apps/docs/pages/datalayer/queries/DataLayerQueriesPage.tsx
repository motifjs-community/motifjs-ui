import { ApiTable, Code, Example, Rich, Section } from '../../../shared/doc';
import { sources } from '../../../shared/sources';
import Groups from './examples/Groups';
import Playground from './examples/Playground';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const OPERATORS = [
  ['=', 'Equal. With an empty value it matches the rows whose field is blank, as `isblank` does.'],
  ['<>', 'Not equal. With an empty value it matches the rows whose field is not blank, as `isnotblank` does.'],
  ['<  <=  >  >=', "Order, by the field's type: numbers, dates by day or moment, text in the locale's collation. A blank row value never matches, and with an empty condition value nothing matches."],
  ['contains', "The value stands somewhere in the field's text. An empty value filters nothing out, like an empty filter box."],
  ['notcontains', "The value stands nowhere in the field's text. An empty value filters nothing out."],
  ['startswith', "The field's text starts with the value."],
  ['endswith', "The field's text ends with the value."],
  ['between', 'The field is inside `[from, to]`, both ends included; a `null` end leaves that side open.'],
  ['in', 'The field equals one of the values of an array; an empty value among them matches blank rows.'],
  ['notin', 'The field equals none of the values of an array.'],
  ['isblank', 'The field is blank (see below); the condition takes no value.'],
  ['isnotblank', 'The field is not blank; the condition takes no value.'],
];

const HELPERS = [
  ['data.where(field, op, value?, options?)', '`FilterCondition`', 'One condition. `options` compares text with case (`{ caseSensitive: true }`, or `true` alone) or compares the field through an `interval`.'],
  ['data.and(...filters)  data.or(...filters)', '`FilterExpression | null`', 'Joins filters. Arguments that are `null` or `undefined` are left out, a single remaining argument is returned as it is, and nothing left gives `null`, so optional conditions join without checks.'],
  ['data.not(filter)', '`FilterExpression`', 'The rows the filter does not match.'],
  ['data.none()', '`FilterExpression`', 'A filter no row passes (an `or` of nothing): a search that matched no field.'],
  ['data.isCondition(filter)', '`boolean`', 'Whether a filter expression is a single condition; a type guard for code that walks an expression.'],
  ['data.isFilterExpression(value)', '`boolean`', 'Whether a value is a filter expression: a condition with a known operator, or `and`, `or`, `not` of them.'],
  ['data.fieldsInFilter(filter)', '`Set<string>`', 'The names of the fields the filter reads.'],
  ['data.validateFilter(value)', '`void`', 'Throws a `TypeError` that names the place and the problem when the value is not a filter expression. Adapters validate the filter of every load and reject a wrong one with `MJD302`.'],
  ['data.createRowFilter(filter, context?)', '`(row) => boolean`', "A function that tests a row against the filter, for filtering in memory. A field without a declared type takes the type of the condition's value."],
];

const COMPARE_OPTIONS = [
  ['fields', "The declared type of each field: `'string'`, `'number'`, `'boolean'`, `'date'` (a calendar day, compared by day), `'datetime'` (a moment) or `'guid'` (an id, compared without case)."],
  ['locale', "The locale text is compared in, in memory: its case rules and its collation. With `locale: 'tr'`, `İ` matches `i` and `I` matches `ı`."],
  ['filterValue', "Filtering in memory reads the field with this function instead (a computed value); `undefined` for the field's own value."],
  ['sortValue', "Sorting in memory reads the field with this function instead (a computed value); `undefined` for the field's own value."],
  ['compare', "Sorting in memory compares the field's values with this function instead of the type rules; empty values still go last."],
];

const SUMMARY_TYPES = [
  ['count', 'The number of rows. It reads no field, so the item needs none.'],
  ['countDistinct', 'The number of different values that are not empty, compared the way filters compare them: text without case in the locale, `date` fields by day. Over no values it is 0.'],
  ['sum  avg', 'Read numbers; a value that does not read as a number is left out. Over no values, `sum` is 0 and `avg` is `null`.'],
  ['min  max', "Follow the field's order: numbers, dates by day or moment, text in the locale's collation. Over no values they are `null`."],
];

const LOAD_OPTIONS = [
  ['filter', '`FilterExpression | null`', 'The rows the query matches. See [Filters as data](#filters).'],
  ['sort', '`SortItem[]`', 'The order of the rows: `{ field, dir }` items, applied in order. See [Sorting](#sorting).'],
  ['skip', '`number`', 'Rows left out before the page, 0 or more (fractions are floored); with `group`, top-level groups.'],
  ['take', '`number`', 'Rows the page holds; with `group`, top-level groups.'],
  ['count', '`boolean`', 'Also returns the number of matching rows in `total` and, with `group`, of top-level groups in `groupCount`.'],
  ['select', '`string[]`', 'The fields the rows of the result hold; a dotted path reaches a nested field. See [Selecting fields](#paging).'],
  ['expand', '`string[]`', "Related data to include, OData's `$expand` ([OData](/data-layer/odata)); a backend without the concept ignores it."],
  ['group', '`GroupItem[]`', 'Grouping levels; the result holds `groups`, and `rows` in group order. See [Groups](#groups).'],
  ['groupsOnly', '`boolean`', 'With `group`: only the groups with their keys, counts and `groupSummary`, no rows; `rows` is empty.'],
  ['groupSummary', '`SummaryItem[]`', 'Summary values of each group, at every level.'],
  ['summary', '`SummaryItem[]`', 'Summary values of all matching rows, not only the page. See [Summaries](#summaries).'],
  ['params', '`Record<string, unknown>`', 'Passed to the backend as they are.'],
  ['signal', '`AbortSignal`', 'Cancels the load; a cancelled load rejects with `MJD105`.'],
];

const LOAD_RESULT = [
  ['rows', '`T[]`', "The rows of the page; with `group`, every row of the page's groups, in group order; empty with `groupsOnly`."],
  ['total', '`number`', 'With `count`: the number of matching rows, paging aside.'],
  ['groups', '`RowGroup<T>[]`', 'With `group`: the top-level groups of the page.'],
  ['groupCount', '`number`', 'With `group` and `count`: the number of top-level groups.'],
  ['summary', '`unknown[]`', 'With `summary`: its values, in the order of the items.'],
];

const FILTER_TYPES = [
  ['FilterExpression', "A `FilterCondition`, or `{ and: FilterExpression[] }`, `{ or: FilterExpression[] }`, `{ not: FilterExpression }`. Plain data, so a filter can be kept, sent and translated into each backend's query language."],
  ['FilterCondition.field', 'The field the condition reads; a dotted path reaches a nested value.'],
  ['FilterCondition.op', 'A `FilterOperator`: one of the [operators](#filters) above.'],
  ['FilterCondition.value', 'The value compared: `[from, to]` for `between`, an array for `in` and `notin`, none for `isblank` and `isnotblank`.'],
  ['FilterCondition.caseSensitive', 'Compares text exactly. The default compares without case, in the locale.'],
  ['FilterCondition.interval', 'Compares the field through an interval, as a pivot level groups it. See [Conditions through an interval](#filters).'],
];

const ITEMS = [
  ['SortItem', "`{ field, dir }`: one sort level; `dir` is `'asc'` or `'desc'`. A dotted `field` reads a nested value."],
  ['GroupItem', "`{ field, dir? }`: one grouping level; rows with the same value of `field` form a group, ordered by that value. `dir` defaults to `'asc'`."],
  ['SummaryItem', '`{ type, field?, skipEmpty? }`: one summary value. See [Summaries](#summaries).'],
];

const ROW_GROUP = [
  ['field', 'The field of the grouping level.'],
  ['key', 'The value of `field` in the group, as the first row of the group holds it; `null` for empty values.'],
  ['count', 'The rows in the group, all levels below included.'],
  ['items', 'The rows of the group, on the last grouping level; left out above it and with `groupsOnly`.'],
  ['groups', 'The groups of the level below, above the last level.'],
  ['summary', 'The values of `groupSummary`, in order.'],
];

const EVALUATE_CONTEXT = [
  ['fields', 'The declared field types, as the adapter option of the same name.'],
  ['locale', 'The locale text is compared in.'],
  ['filterValue', 'Filtering reads the field with this function instead (a computed value).'],
  ['sortValue', 'Sorting reads the field with this function instead (a computed value).'],
  ['compare', "Sorting compares the field's values with this function instead of the type rules; empty values still go last."],
  ['groupValue', 'Grouping reads the field with this function instead (a value of its own to group by), also to order the groups.'],
  ['groupCompare', 'The groups of a field are ordered with this function instead (of their values); empty values still go last.'],
  ['summaryValue', 'Summaries read the field with this function instead (a computed value).'],
];

export default function DataLayerQueriesPage() {
  return (
    <>
      <p class="lead">
        <Rich text="Every adapter takes the same query, `LoadOptions` (a filter, a sort order, a page, the fields to select, grouping levels and summaries), and answers it with a `LoadResult`. This page describes each part of the query, the filter format the whole kit shares, and the memory engine that runs a query over rows in the browser." />
      </p>

      <Section anchor="filters" title="Filters as data">
        <p>
          <Rich text="A filter is plain data: a condition `{ field, op, value }`, or `and`, `or` and `not` of other filters. Because it is data, it can be kept in state, stored and sent, and every adapter translates it for its backend (the REST adapter sends it as JSON, the OData adapter writes `$filter`) or applies it in memory where the backend cannot filter. The builders under `data` produce the same objects:" />
        </p>
        <Code
          code={`
import { data } from '@motifx-community/data';

const filter = data.and(
  data.where('city', '=', 'Ankara'),
  data.or(data.where('amount', '>=', 100), data.where('product', '=', 'Desk')),
  data.not(data.where('customer', 'startswith', 'test')),
);

// The same filter as data:
// { and: [
//   { field: 'city', op: '=', value: 'Ankara' },
//   { or: [{ field: 'amount', op: '>=', value: 100 }, { field: 'product', op: '=', value: 'Desk' }] },
//   { not: { field: 'customer', op: 'startswith', value: 'test' } },
// ] }
`}
        />
        <p>
          <Rich text="[FilterBuilder](/filterbuilder) is the kit's component that builds these filters, as a user edits conditions. The [expression language](/expressions) is a different thing: it computes values and rules from text, while a filter is a data structure every backend can run." />
        </p>
        <h3>
          <Rich text="Operators" />
        </h3>
        <p>
          <Rich text="Text compares without case in the adapter's locale unless the condition sets `caseSensitive`; [How values compare](#comparison) gives the rules." />
        </p>
        <ApiTable head={['Operator', 'Meaning']} rows={OPERATORS} />
        <h3>
          <Rich text="Fields that hold several values" />
        </h3>
        <p>
          <Rich text="A field may hold an array of values, such as the tags of an article. A condition matches the row when one of the values matches; with a negative operator (`<>`, `notin`, `notcontains`), when none of them does." />
        </p>
        <h3>
          <Rich text="Blank values" />
        </h3>
        <p>
          <Rich text="`isblank` matches `null`, `undefined`, `NaN` and text of only spaces. A field that holds an array is blank when no value in it is other than blank; an empty array is blank too. `=` with an empty value asks the same question, and `<>` with an empty value matches the rest, so a condition whose editor was left empty behaves as a blank test. The text operators with an empty value filter nothing out instead, like an empty filter box." />
        </p>
        <h3>
          <Rich text="Conditions through an interval" />
        </h3>
        <p>
          <Rich text="A condition with an `interval` compares the value the interval reads, as [a pivot level](/data-layer/pivot) groups it: a part of a date (`'year'`, `'quarter'`, `'month'`, `'day'`, `'dayOfWeek'` or `'date'`, the calendar day), or ranges of numbers of a given width, each named by its start. A value the interval cannot read is blank. The OData adapter writes date intervals with its date functions." />
        </p>
        <Code
          code={`
// Orders of 2026, whatever the day:
data.where('orderedOn', '=', 2026, { interval: 'year' });
// Amounts of 100 up to but not including 150 (ranges of 50, named by their start):
data.where('amount', '=', 100, { interval: 50 });
`}
        />
        <h3>
          <Rich text="Filters a backend cannot write" />
        </h3>
        <p>
          <Rich text="`adapter.canFilter(filter)` indicates whether the backend applies a filter. The base adapter answers `true` for every filter; the OData adapter answers `false` for one its query language cannot write, such as a condition on the day of the week, which OData has no function for. Such a filter is left to the caller, who loads the rows without it and filters them in memory with `createRowFilter`." />
        </p>
        <h3>
          <Rich text="Helpers" />
        </h3>
        <ApiTable head={['Function', 'Returns', 'Description']} rows={HELPERS} />
      </Section>

      <Section anchor="comparison" title="How values compare">
        <p>
          <Rich text="The memory engine compares two values by the field's type: numbers as numbers, `date` fields by calendar day, `datetime` fields by moment, `guid` ids without case, booleans with `false` before `true`, and everything else as text. The type comes from the adapter's `fields` option; a field without a declared type takes the type of the value it meets: the condition's value when filtering, the first value that is not empty when sorting or grouping." />
        </p>
        <p>
          <Rich text="Text compares in the adapter's `locale`, without case unless the condition sets `caseSensitive`; with `locale: 'tr'`, `'izmir'` matches `'İzmir'`. Digits inside text compare as numbers, so `'order 2'` sorts before `'order 10'`. A `date` field also reads a `'2026-03-01'` text as that calendar day, the way a date editor writes it." />
        </p>
        <p>
          <Rich text="Three adapter options change what memory reads and compares for a particular field. Each is called once per field and returns a function for the fields it covers, `undefined` for the rest:" />
        </p>
        <ApiTable head={['Option', 'Description']} rows={COMPARE_OPTIONS} />
        <Code
          code={`
const RANK: Record<string, number> = { ordered: 0, shipped: 1, delivered: 2 };

const orders = new data.ArrayAdapter<Order, number>({
  data: rows,
  key: 'id',
  locale: 'tr',
  fields: { orderedOn: 'date', amount: 'number' },
  // Filtering and sorting read the full name, a value the rows do not hold:
  filterValue: (field) => (field === 'customer' ? (row) => \`\${row.firstName} \${row.lastName}\` : undefined),
  sortValue: (field) => (field === 'customer' ? (row) => \`\${row.lastName} \${row.firstName}\` : undefined),
  // The status sorts by rank, not by its text:
  compare: (field) => (field === 'status' ? (a, b) => RANK[a as string] - RANK[b as string] : undefined),
});
`}
        />
        <p>
          <Rich text="These options reach only the work done in memory. A backend that filters or sorts itself never sees them, so a field a backend cannot compute is paired with `capabilities` that move its work into memory; see [Where the work runs](#engine)." />
        </p>
      </Section>

      <Section anchor="sorting" title="Sorting">
        <p>
          <Rich text="`sort` is a list of `{ field, dir }` items, applied in order: rows equal in the first item are ordered by the second. `dir` is `'asc'` or `'desc'`. The sort is stable, so rows equal in every item keep the order the backend returned them in, and a dotted `field` reads a nested value (`'customer.name'`)." />
        </p>
        <p>
          <Rich text="Empty values (`null`, `undefined`, `''`, `NaN`) go last, whatever the direction. Other values compare as [the field's type says](#comparison), and `sortValue` and `compare` change what a field sorts by. `data.sortRows(rows, sort, context)` sorts an array with the same rules, without the rest of a query." />
        </p>
      </Section>

      <Section anchor="paging" title="Paging, counting and selecting fields">
        <p>
          <Rich text="`skip` and `take` cut the page out of the matching rows, after filtering and sorting. Both are numbers of 0 or more, fractions floored; anything else fails the load with `MJD302`. With `count: true` the result also carries `total`, the number of matching rows without the paging; it is the number a pager shows. When the query groups, `skip` and `take` count top-level groups instead, and `count` also fills `groupCount`; see [Groups](#groups)." />
        </p>
        <p>
          <Rich text="`select` names the fields the rows of the result hold; a dotted path reaches a nested field and is written back at the same place. Without `select`, the `ArrayAdapter` returns the row objects themselves; with it, every row of the result is a new object of the selected fields alone. `data.pickFields(row, fields)` picks the same way from one row." />
        </p>
        <p>
          <Rich text="`expand` names related data to include with each row. The concept is OData's `$expand` ([OData](/data-layer/odata)); the REST adapter's default query passes the list on as `expand`, and a backend without the concept ignores it. `params` go to the backend as they are, for values of your own, and `signal` cancels the load: a cancelled load rejects with `MJD105`." />
        </p>
      </Section>

      <Section anchor="playground" title="Build a query">
        <p>
          <Rich text="The playground below runs a query over 240 invented orders in an `ArrayAdapter`, every 19th without a city. The editors build one or two conditions, a sort and a page; under them stand the load as code, the filter as the data it stands for, and the rows and `total` the load resolves to. The blank tests, empty values and the `amount` ranges of the sections above can all be tried here." />
        </p>
        <Example title="Filter, sort and page" files={code('Playground.tsx', 'orders.ts')} stack>
          <Playground />
        </Example>
      </Section>

      <Section anchor="groups" title="Groups">
        <p>
          <Rich text="`group` names grouping levels: rows with the same value of `field` form a group, and groups are ordered by that value (`dir`, `'asc'` by default). The result's `groups` holds one `RowGroup` per group of the first level: its `field`, its `key`, its `count` of rows with all levels below included, and either its rows in `items` (on the last level) or the groups of the next level in `groups`. The result's `rows` holds the same rows flat, in group order, and the query's `sort` orders them inside the groups." />
        </p>
        <p>
          <Rich text="Values group the way filters compare them: text without case in the locale, declared `date` fields by day. The key keeps the value as the first row of the group holds it. Empty values form one group whose key is `null`, ordered last whatever the direction." />
        </p>
        <p>
          <Rich text="With `group`, `skip` and `take` page by top-level groups, each page carrying whole groups with their rows, and `count` fills `groupCount` with the number of top-level groups, next to `total` with the number of rows. `groupsOnly: true` answers with the groups, their counts and their `groupSummary` alone and leaves `rows` empty, for a view that opens closed groups on demand." />
        </p>
      </Section>

      <Section anchor="summaries" title="Summaries">
        <p>
          <Rich text="`summary` computes values over every matching row, not only the page; `groupSummary` computes its items for every group, at every level. An item is `{ type, field }`, and the values come back in item order: the query's in the result's `summary`, a group's in its own `summary`." />
        </p>
        <ApiTable head={['Type', 'Meaning']} rows={SUMMARY_TYPES} />
        <p>
          <Rich text="`skipEmpty` leaves empty values (`null`, `undefined`, `''`, `NaN`) out of an item; its default is `true`. With `false`, `sum` and `avg` count them as 0, which changes the denominator of `avg`; `min` and `max` have no order for them and leave them out either way. The option works in memory only: a backend computes summaries its own way." />
        </p>
        <p>
          <Rich text="In memory, a summary reads its field through the evaluate context's `summaryValue` when the caller provides one, for computed values. `data.summarize(rows, items, context)` computes the same summary values over an array, and `data.SummaryRule` carries one item's rule: `start()` returns an accumulator fed one row at a time, for computing the same summaries over rows a view already holds." />
        </p>
        <p>
          <Rich text="The example groups the orders by city, and inside each city by product, with the `sum` of the amounts as the group summary, three top-level groups a page. The list mirrors the shape of `groups`: one line per group with its `field`, `key`, `count` and `summary`, the levels nested. The orders without a city form the group whose key is `null`, on the last page. Under the groups stand the query's own `summary` values, computed over all 240 orders on every page." />
        </p>
        <Example title="Groups and summaries" files={code('Groups.tsx', 'orders.ts')} stack>
          <Groups />
        </Example>
      </Section>

      <Section anchor="engine" title="Where the work runs">
        <p>
          <Rich text="A backend runs the parts of a query its capabilities include, and the adapter runs the rest in memory over the rows the backend returns; [the overview](/data-layer#capabilities) introduces the split and [the API reference](/data-layer/api#capabilities) lists every capability. The split keeps results exact: filtering, sorting, grouping or summarizing in memory needs every matching row, so paging and counting move into memory with them; grouping and summaries stay together; and a field selection is applied after the memory work, so it never drops a field the work reads." />
        </p>
        <p>
          <Rich text="The same engine is callable directly: `data.queryArray(rows, options, context)` runs a whole `LoadOptions` over an array and returns a `LoadResult`; it is what the `ArrayAdapter` answers with. Without `select`, the rows of the result are the array's own objects. The context is optional; `adapter.evaluateContext` gives an adapter's own, built from its options." />
        </p>
        <Code
          code={`
const result = data.queryArray(
  orders,
  {
    filter: data.where('city', '=', 'Ankara'),
    group: [{ field: 'product' }],
    groupSummary: [{ type: 'sum', field: 'amount' }],
    count: true,
  },
  { locale: 'tr', fields: { orderedOn: 'date' } },
);
`}
        />
      </Section>

      <Section anchor="api" title="API reference">
        <h3>
          <Rich text="LoadOptions" />
        </h3>
        <ApiTable head={['Option', 'Type', 'Description']} rows={LOAD_OPTIONS} />
        <h3>
          <Rich text="LoadResult" />
        </h3>
        <ApiTable head={['Member', 'Type', 'Description']} rows={LOAD_RESULT} />
        <h3>
          <Rich text="Filter types" />
        </h3>
        <ApiTable head={['Member', 'Description']} rows={FILTER_TYPES} />
        <h3>
          <Rich text="Sort, group and summary items" />
        </h3>
        <ApiTable head={['Type', 'Meaning']} rows={ITEMS} />
        <h3>
          <Rich text="RowGroup" />
        </h3>
        <ApiTable head={['Member', 'Description']} rows={ROW_GROUP} />
        <h3>
          <Rich text="EvaluateContext" />
        </h3>
        <p>
          <Rich text="The context the memory engine reads rows with; `createRowFilter`, `sortRows`, `queryArray` and `summarize` all take one. An adapter builds its own from its options (`adapter.evaluateContext`). `groupValue`, `groupCompare` and `summaryValue` have no adapter option: callers of the engine, such as the kit's components, pass them for computed values of their own." />
        </p>
        <ApiTable head={['Member', 'Description']} rows={EVALUATE_CONTEXT} />
      </Section>
    </>
  );
}
