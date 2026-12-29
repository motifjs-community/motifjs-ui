var e=`import { reactive } from '@motifx/core';\r
import { Button, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
/** Fields moved between the areas at run time, a field taken out, and a filter field that only filters. */\r
export default function Areas() {\r
  const s = reactive({ swapped: false, product: true });\r
  // A function is tracked: a new list of fields loads the pivot again.\r
  const fields = (): PivotGridField<Sale>[] => [\r
    { field: 'region', title: 'Region', area: s.swapped ? 'column' : 'row' },\r
    { field: 'product', title: 'Product', area: s.swapped ? 'row' : 'column', visible: s.product },\r
    { field: 'city', title: 'City', area: 'filter', filterValues: ['İstanbul', 'Bursa', 'Ankara', 'İzmir'] },\r
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  ];\r
\r
  return (\r
    <>\r
      <PivotGrid class="pg-areas" style="block-size: 18rem" data={sales} fields={fields} label="Sales of four cities by region and product" />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Swap rows and columns" variant="outline" onclick={() => (s.swapped = !s.swapped)} />\r
        <CheckBox label="Product field" x-model={() => s.product} />\r
      </Stack>\r
    </>\r
  );\r
}\r
`,t=`import { reactive } from '@motifx/core';\r
import { PivotGrid, type PivotGridCellContext, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'column' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 }, width: 150 },\r
];\r
\r
// The largest amount of a city: the bars are measured against it.\r
const byCity = new Map<string, number>();\r
for (const sale of sales) byCity.set(sale.city, (byCity.get(sale.city) ?? 0) + sale.amount);\r
const largest = Math.max(...byCity.values());\r
\r
// A bar before the text in the cells of a region and a city; the context is written in place, so the getters follow.\r
function cell(ctx: PivotGridCellContext<Sale>) {\r
  const share = () => (ctx.rowKind === 'member' && ctx.columnKind === 'member' && typeof ctx.value === 'number' ? Math.round((ctx.value / largest) * 40) : 0);\r
  return (\r
    <span style="display: flex; align-items: center; gap: var(--mx-space-2); inline-size: 100%">\r
      <span style={() => \`flex: none; block-size: 0.375rem; border-radius: var(--mx-radius-full); background: var(--mx-color-accent-fg); inline-size: \${share()}%\`} />\r
      <span style="margin-inline-start: auto">{() => ctx.text}</span>\r
    </span>\r
  );\r
}\r
\r
/** Content of its own in the data cells, a text where no sale falls, and the cell clicked. */\r
export default function Cells() {\r
  const s = reactive({ clicked: 'Click a cell.' });\r
\r
  return (\r
    <>\r
      <PivotGrid\r
        class="pg-cells"\r
        style="block-size: 18rem"\r
        data={sales}\r
        fields={fields}\r
        emptyText="–"\r
        cellTemplate={cell}\r
        onCellClick={(e) => (s.clicked = \`\${e.rowPath.join(' › ') || 'Grand total'}, \${e.columnPath.join(' › ') || 'Grand total'}: \${e.value === undefined ? 'no sales' : e.text}\`)}\r
        label="Sales by region and city"\r
      />\r
      <output class="pg-cells-clicked">{() => s.clicked}</output>\r
    </>\r
  );\r
}\r
`,n=`import { reactive } from '@motifx/core';\r
import { CheckBox, PivotGrid, type PivotGridColumn, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'product', title: 'Product', area: 'column' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
const sales = makeSales(20000);\r
\r
/** What a column is called: its field's title. */\r
const titleOf = (column: PivotGridColumn<Sale>) => ('field' in column && column.field ? column.field.title : column.area);\r
\r
/**\r
 * Columns resized at the end of a header (a title of the corner for a column of row headers), or with "Width" in its\r
 * menu and the arrow keys; narrow, the column headers' text wraps.\r
 */\r
export default function ColumnWidths() {\r
  const s = reactive({ told: '', wrap: true });\r
\r
  return (\r
    <>\r
      <CheckBox label="Wrap column headers" x-model={() => s.wrap} />\r
      <PivotGrid\r
        class="pg-widths"\r
        style="block-size: 20rem"\r
        data={sales}\r
        fields={fields}\r
        rowHeaderLayout="tabular"\r
        label="Sales by city and product"\r
        columnResizing={{ minWidth: 60 }}\r
        wrapColumnHeaders={() => s.wrap}\r
        onColumnResized={(e) => (s.told = \`\${titleOf(e.column)}: \${e.width} px\`)}\r
      />\r
      <output class="pg-widths-told">{() => s.told}</output>\r
    </>\r
  );\r
}\r
`,r=`import { PivotGrid, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const SEASONS = ['Winter', 'Spring', 'Summer', 'Autumn'];\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { title: 'Size', area: 'row', value: (sale) => (sale.amount >= 250 ? 'Large' : 'Small') },\r
  // The season's number orders the members, its name shows.\r
  { title: 'Season', area: 'column', type: 'number', value: (sale) => Math.floor((Number(sale.date.slice(5, 7)) % 12) / 3), format: (season) => SEASONS[Number(season)] },\r
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum', format: (units) => \`\${units} pcs\` },\r
];\r
\r
/** Members read from the rows by functions, and members and values shown by functions. */\r
export default function Computed() {\r
  return <PivotGrid class="pg-computed" style="block-size: 14rem" data={sales} fields={fields} label="Units by sale size and season" />;\r
}\r
`,i=`import { reactive } from '@motifx/core';\r
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'product', title: 'Product', area: 'column' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum' },\r
];\r
\r
/** The pivot's menu on its headers and cells, with an item of the app's own on a data cell. */\r
export default function ContextMenu() {\r
  const s = reactive({ picked: 'Right-click a data cell, or press Shift+F10 on it, and choose “Note this value”.' });\r
\r
  return (\r
    <>\r
      <PivotGrid\r
        class="pg-menu"\r
        style="block-size: 22rem"\r
        data={sales}\r
        fields={fields}\r
        fieldPanel={{ visible: true }}\r
        label="Sales with a menu on every header and cell"\r
        onContextMenuPreparing={(e) => {\r
          const cell = e.cell;\r
          if (e.area !== 'data' || !cell) return;\r
          const where = [cell.rowPath.join(' › ') || 'Grand total', cell.columnPath.join(' › ') || 'Grand total'].join(', ');\r
          e.items.unshift({ text: 'Note this value', click: () => (s.picked = \`\${cell.dataField?.title}, \${where}: \${cell.text}\`) });\r
        }}\r
      />\r
      <p class="pg-menu-note" aria-live="polite">\r
        {s.picked}\r
      </p>\r
    </>\r
  );\r
}\r
`,a=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, PivotGrid, type PivotGridField, type PivotGridSummaryDisplayMode } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const MODES: { value: PivotGridSummaryDisplayMode; text: string }[] = [\r
  { value: 'percentOfRowTotal', text: 'Of the row' },\r
  { value: 'percentOfColumnTotal', text: 'Of the column' },\r
  { value: 'percentOfGrandTotal', text: 'Of all' },\r
  { value: 'percentOfRowParent', text: 'Of the region' },\r
];\r
\r
/** The amount of each city and year beside its share: of its row, of its column, of all, or of its region. */\r
export default function Display() {\r
  const s = reactive({ mode: 'percentOfRowTotal' as PivotGridSummaryDisplayMode });\r
  const fields = (): PivotGridField<Sale>[] => [\r
    { field: 'region', title: 'Region', area: 'row', expanded: true },\r
    { field: 'city', title: 'City', area: 'row' },\r
    { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },\r
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
    { field: 'amount', name: 'share', title: 'Share', type: 'number', area: 'data', summaryType: 'sum', summaryDisplayMode: s.mode },\r
  ];\r
\r
  return (\r
    <>\r
      <ButtonGroup label="Share" items={MODES} x-model={() => s.mode} />\r
      <PivotGrid class="pg-display" style="block-size: 24rem" data={sales} fields={fields} label="Amounts and their shares by city and year" />\r
    </>\r
  );\r
}\r
`,o=`import { reactive } from '@motifx/core';\r
import type { data } from '@motifx-community/data';\r
import { DataGrid, MxForm, PivotGrid, type GridColumn, type PivotGridCellDblClickEventArgs, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
const columns: GridColumn<Sale>[] = [\r
  { field: 'date', title: 'Date', type: 'date', width: 130 },\r
  { field: 'city', title: 'City', width: 140 },\r
  { field: 'product', title: 'Product', width: 140, flex: 1 },\r
  { field: 'units', title: 'Units', type: 'number', width: 90 },\r
  { field: 'amount', title: 'Amount', type: 'number', width: 120, format: { maximumFractionDigits: 2 } },\r
];\r
\r
/** A double click or Enter on a cell shows the sales it sums up, in a window. */\r
export default function DrillDown() {\r
  // The data source of the rows shown stays out of the reactive state; \`shown\` tells a new one.\r
  const s = reactive({ open: false, title: '', shown: 0 });\r
  let rows: data.DataSource<Sale, any> | null = null;\r
  let pivot: PivotGrid<Sale> | null = null;\r
\r
  const drill = async (e: PivotGridCellDblClickEventArgs<Sale>) => {\r
    const { dataSource } = await pivot!.drillDown(e, { loadMode: 'blocks', sort: [{ field: 'date', dir: 'desc' }] });\r
    rows?.dispose();\r
    rows = dataSource;\r
    s.shown++;\r
    s.title = \`\${e.text} · \${[...e.rowPath, ...e.columnPath].join(' · ') || 'all sales'}\`;\r
    s.open = true;\r
  };\r
\r
  return (\r
    <>\r
      <PivotGrid class="pg-drill" style="block-size: 18rem" data={sales} fields={fields} label="Sales by region and quarter" onCellDblClick={drill} ref={(g: PivotGrid<Sale>) => (pivot = g)} />\r
      <MxForm class="pg-drill-window" title={() => s.title} x-model={() => s.open} width={720} resizable>\r
        <DataGrid style="block-size: 22rem" dataSource={() => (s.shown ? rows : null)} columns={columns} label="The sales of the cell" locale="en" />\r
      </MxForm>\r
    </>\r
  );\r
}\r
`,s=`import { reactive } from '@motifx/core';\r
import { CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
type Rated = Sale & { rating: number | null };\r
\r
// Ratings were taken from the second half of 2024, nowhere in the Black Sea and never in Muğla.\r
const sales: Rated[] = makeSales(20000).map((s) => ({ ...s, rating: s.date < '2024-07-01' || s.region === 'Black Sea' || s.city === 'Muğla' ? null : 1 + (s.id % 5) }));\r
\r
const fields: PivotGridField<Rated>[] = [\r
  { field: 'region', title: 'Region', area: 'row', expanded: true },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true },\r
  { field: 'rating', title: 'Rating', type: 'number', area: 'data', summaryType: 'avg', format: { maximumFractionDigits: 2 } },\r
];\r
\r
/** Rows and columns whose average rating is empty, shown or left out. */\r
export default function EmptyMembers() {\r
  const s = reactive({ rows: true, columns: true });\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <CheckBox label="Empty rows" x-model={() => s.rows} />\r
        <CheckBox label="Empty columns" x-model={() => s.columns} />\r
      </Stack>\r
      <PivotGrid\r
        class="pg-empty"\r
        style="block-size: 22rem"\r
        data={sales}\r
        fields={fields}\r
        showEmptyRows={() => s.rows}\r
        showEmptyColumns={() => s.columns}\r
        label="Average rating by region and quarter"\r
      />\r
    </>\r
  );\r
}\r
`,c=`import { reactive } from '@motifx/core';\r
import { Button, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  // The years open from code only: their headers have no arrow.\r
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], allowExpanding: false },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
/** Every member opened and closed from code, a member kept closed by \`onExpanding\`, years the user does not open, and a log of the events. */\r
export default function Expanding() {\r
  const s = reactive({ log: [] as { id: number; text: string }[] });\r
  let next = 0;\r
  const log = (text: string) => {\r
    s.log.unshift({ id: ++next, text });\r
    if (s.log.length > 5) s.log.pop();\r
  };\r
  let grid: PivotGrid<Sale> | null = null;\r
\r
  return (\r
    <>\r
      <PivotGrid\r
        class="pg-expanding"\r
        style="block-size: 22rem"\r
        data={sales}\r
        fields={fields}\r
        label="Sales by region and quarter"\r
        onExpanding={(e) => {\r
          if (e.area === 'row' && e.expanded && e.path[0] === 'Mediterranean') {\r
            e.cancel = true;\r
            log('Mediterranean stays closed');\r
          }\r
        }}\r
        onExpanded={(e) => log(\`\${e.expanded ? 'Opened' : 'Closed'} \${e.path.join(' › ')}\`)}\r
        onContentReady={(e) => log(\`Drawn: \${e.result?.rows.children?.length ?? 0} regions\`)}\r
        ref={(g: PivotGrid<Sale>) => (grid = g)}\r
      />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Open every row" variant="outline" onclick={() => grid?.expandAll('row')} />\r
        <Button text="Close every row" variant="outline" onclick={() => grid?.collapseAll('row')} />\r
        <Button text="Open every column" variant="outline" onclick={() => grid?.expandAll('column')} />\r
        <Button text="Close every column" variant="outline" onclick={() => grid?.collapseAll('column')} />\r
      </Stack>\r
      <ol class="pg-expanding-log" aria-label="What happened" aria-live="polite">\r
        {s.log.map((entry) => (\r
          <li key={entry.id}>{entry.text}</li>\r
        ))}\r
      </ol>\r
    </>\r
  );\r
}\r
`,l=`import { reactive } from '@motifx/core';\r
import { Button, ButtonGroup, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City' },\r
  { field: 'product', title: 'Product', area: 'column' },\r
  { field: 'date', title: 'Year', type: 'date', groupInterval: 'year' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  { field: 'units', title: 'Units', type: 'number', summaryType: 'sum' },\r
];\r
\r
/** The field chooser, from the panel's button or from code: beside or over the areas, applied at once or with OK. */\r
export default function FieldChooser() {\r
  const s = reactive({ layout: 'side' as 'side' | 'stacked', mode: 'instantly' as 'instantly' | 'onDemand' });\r
  let pivot: PivotGrid<Sale> | null = null;\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <ButtonGroup label="Layout" items={[{ value: 'side', text: 'Side by side' }, { value: 'stacked', text: 'Stacked' }]} x-model={() => s.layout} />\r
        <ButtonGroup label="Changes" items={[{ value: 'instantly', text: 'At once' }, { value: 'onDemand', text: 'With OK' }]} x-model={() => s.mode} />\r
        <Button text="Open the field chooser" variant="outline" onclick={() => pivot?.openFieldChooser()} />\r
      </Stack>\r
      <PivotGrid\r
        class="pg-chooser"\r
        style="block-size: 22rem"\r
        data={sales}\r
        fields={fields}\r
        fieldPanel={{ visible: true }}\r
        fieldChooser={() => ({ layout: s.layout, applyChangesMode: s.mode })}\r
        label="Sales arranged in the field chooser"\r
        ref={(g: PivotGrid<Sale>) => (pivot = g)}\r
      />\r
    </>\r
  );\r
}\r
`,u=`import { reactive } from '@motifx/core';\r
import { Button, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },\r
  { field: 'product', title: 'Product', area: 'filter' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  { field: 'units', title: 'Units', type: 'number', summaryType: 'sum' },\r
];\r
\r
/** The field panel: chips moved between the areas and along them, orders turned, and what the user did told. */\r
export default function FieldPanel() {\r
  const s = reactive({ told: 'Move a chip.' });\r
  let pivot: PivotGrid<Sale> | null = null;\r
  const where = (f: PivotGridField<Sale>) => (f.area ? \`\${f.title} in \${f.area}\` : \`\${f.title} out\`);\r
\r
  return (\r
    <>\r
      <PivotGrid\r
        class="pg-panel"\r
        style="block-size: 26rem"\r
        data={sales}\r
        fields={fields}\r
        fieldPanel={{ visible: true }}\r
        onFieldsChanged={(e) => (s.told = e.fields.map(where).join(', '))}\r
        label="Sales arranged in the field panel"\r
        ref={(g: PivotGrid<Sale>) => (pivot = g)}\r
      />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Units into the data fields" variant="outline" onclick={() => pivot?.fieldOption('units', 'area', 'data')} />\r
        <Button text="Start again" variant="outline" onclick={() => pivot && (pivot.fields = [...fields])} />\r
        <output class="pg-panel-told">{() => s.told}</output>\r
      </Stack>\r
    </>\r
  );\r
}\r
`,d=`import { data } from '@motifx-community/data';\r
import { PivotGrid, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const COAST = ['Aegean', 'Black Sea', 'Marmara', 'Mediterranean'];\r
\r
const fields: PivotGridField<Sale>[] = [\r
  {\r
    field: 'region',\r
    title: 'Region',\r
    area: 'row',\r
    // The regions, after an entry of the app's own.\r
    headerFilterItems: async ({ values }) => [{ text: 'On the coast', value: data.where('region', 'in', COAST) }, ...(await values())],\r
  },\r
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  {\r
    name: 'size',\r
    field: 'amount',\r
    title: 'Sale size',\r
    area: 'filter',\r
    headerFilterItems: [\r
      { text: 'Under 100', value: data.where('amount', '<', 100) },\r
      { text: '100 to 300', value: data.and(data.where('amount', '>=', 100), data.where('amount', '<', 300)) },\r
      { text: '300 and over', value: data.where('amount', '>=', 300) },\r
    ],\r
  },\r
];\r
\r
/** Header filters with entries of their own: a group of regions beside the regions, and ranges of amounts. */\r
export default function FilterItems() {\r
  return <PivotGrid class="pg-filter-items" style="block-size: 20rem" data={sales} fields={fields} fieldPanel={{ visible: true }} label="Sales by region and year" />;\r
}\r
`,f=`import { data } from '@motifx-community/data';\r
import { reactive } from '@motifx/core';\r
import { ButtonGroup, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const REGIONS = ['Aegean', 'Black Sea', 'Central Anatolia', 'Marmara', 'Mediterranean'];\r
const PERIODS: { value: string; text: string; members?: unknown[] }[] = [\r
  { value: 'all', text: 'Every quarter' },\r
  { value: 'first', text: 'First quarters', members: [[2024, 1], [2025, 1]] },\r
  { value: '2025', text: '2025', members: [2025] },\r
];\r
\r
/** Regions kept or left out by their values or with large sales, and quarters kept by their members. */\r
export default function Filtering() {\r
  const s = reactive({ regions: ['Aegean', 'Marmara'], large: false, exclude: false, period: 'all' });\r
  const fields = (): PivotGridField<Sale>[] => [\r
    {\r
      field: 'region',\r
      title: 'Region',\r
      area: 'row',\r
      expanded: true,\r
      filterValues: s.large ? [...s.regions, data.where('amount', '>', 400)] : [...s.regions],\r
      filterType: s.exclude ? 'exclude' : 'include',\r
    },\r
    { field: 'city', title: 'City', area: 'row' },\r
    { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true, filterValues: PERIODS.find((p) => p.value === s.period)!.members },\r
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  ];\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <ButtonGroup label="Regions" selection="multiple" items={REGIONS} x-model={() => s.regions} />\r
        <CheckBox label="Or sales over 400" x-model={() => s.large} />\r
        <CheckBox label="Leave these out" x-model={() => s.exclude} />\r
      </Stack>\r
      <ButtonGroup label="Quarters" items={PERIODS} x-model={() => s.period} />\r
      <PivotGrid class="pg-filtering" style="block-size: 22rem" data={sales} fields={fields} label="Sales of the chosen regions and quarters" />\r
    </>\r
  );\r
}\r
`,p=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, PivotGrid, type PivotGridField, type PivotGridGroupInterval } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const INTERVALS: { value: string; text: string; interval: PivotGridGroupInterval }[] = [\r
  { value: 'tree', text: 'Year, quarter, month', interval: ['year', 'quarter', 'month'] },\r
  { value: 'month', text: 'Month', interval: 'month' },\r
  { value: 'weekday', text: 'Day of the week', interval: 'dayOfWeek' },\r
];\r
\r
/** Dates grouped by their parts, and amounts by ranges of 100. */\r
export default function Intervals() {\r
  const s = reactive({ by: 'tree' });\r
  const fields = (): PivotGridField<Sale>[] => [\r
    { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: INTERVALS.find((i) => i.value === s.by)!.interval },\r
    { field: 'amount', title: 'Amount', type: 'number', area: 'column', groupInterval: 100, format: { maximumFractionDigits: 0 } },\r
    { field: 'id', title: 'Sales', area: 'data', summaryType: 'count' },\r
  ];\r
\r
  return (\r
    <>\r
      <ButtonGroup label="Dates by" items={INTERVALS} x-model={() => s.by} />\r
      <PivotGrid class="pg-intervals" style="block-size: 22rem" data={sales} fields={fields} label="Sales by date and amount" />\r
    </>\r
  );\r
}\r
`,m=`import { PivotGrid, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row', expanded: true },\r
  { field: 'city', title: 'City', area: 'row', expanded: true },\r
  { field: 'product', title: 'Product', area: 'row' },\r
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter', 'month'], expanded: true },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
const sales = makeSales(100000);\r
\r
export default function Large() {\r
  return <PivotGrid style="block-size: 30rem" data={sales} fields={fields} label="100,000 sales by place, product and month" />;\r
}\r
`,h=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, PivotGrid, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter', 'month'], expanded: true },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
const LOCALES = [\r
  { value: 'en-US', text: 'English' },\r
  { value: 'tr-TR', text: 'Türkçe' },\r
  { value: 'de-DE', text: 'Deutsch' },\r
];\r
\r
/** The locale of the numbers and the month names, and strings of this pivot's own. */\r
export default function Localization() {\r
  const s = reactive({ locale: 'en-US' });\r
\r
  return (\r
    <>\r
      <ButtonGroup label="Locale" items={LOCALES} x-model={() => s.locale} />\r
      <PivotGrid\r
        class="pg-localization"\r
        style="block-size: 16rem"\r
        data={sales}\r
        fields={fields}\r
        locale={() => s.locale}\r
        texts={{ pivotQuarter: 'Quarter {quarter}', pivotTotal: 'All of {member}', pivotGrandTotal: 'Every region' }}\r
        label="Sales by region and month"\r
      />\r
    </>\r
  );\r
}\r
`,g=`import { PivotGrid, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
const sales = makeSales(20000);\r
\r
export default function Overview() {\r
  return <PivotGrid style="block-size: 26rem" data={sales} fields={fields} label="Sales by region and quarter" />;\r
}\r
`,_=`import { PivotGrid, type PivotGridField, type PivotGridSummaryCell } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
/**\r
 * How much more a product sells in a region than it does everywhere, 100 being the same: the product's share of the\r
 * region against its share of all sales.\r
 */\r
function index(cell: PivotGridSummaryCell<Sale>): number | null {\r
  const value = cell.value() as number | undefined;\r
  const region = cell.total('column').value() as number | undefined;\r
  const product = cell.total('row').value() as number | undefined;\r
  const all = cell.grandTotal().value() as number | undefined;\r
  if (!value || !region || !product || !all) return null;\r
  return (value / region / (product / all)) * 100;\r
}\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'product', title: 'Product', area: 'column' },\r
  { field: 'amount', title: 'Index', type: 'number', area: 'data', summaryType: 'sum', calculateSummaryValue: index, format: { maximumFractionDigits: 0 } },\r
];\r
\r
/** A product's index in each region: a calculation of the field's own over the cell and its totals. */\r
export default function OwnCalculation() {\r
  return <PivotGrid class="pg-own-calculation" style="block-size: 18rem" data={sales} fields={fields} label="Product index by region" />;\r
}\r
`,v=`import { reactive } from '@motifx/core';\r
import { CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const BANDS = ['Low', 'Medium', 'High'];\r
const bandOf = (sale: Sale) => (sale.amount < 100 ? 'Low' : sale.amount < 300 ? 'Medium' : 'High');\r
\r
/** The bands of the sales from low to high, in place of their alphabetical order. */\r
export default function OwnOrder() {\r
  const s = reactive({ own: true, descending: false });\r
  const fields = (): PivotGridField<Sale>[] => [\r
    { field: 'region', title: 'Region', area: 'row' },\r
    {\r
      name: 'band',\r
      title: 'Sale band',\r
      value: bandOf,\r
      area: 'column',\r
      compare: s.own ? (a, b) => BANDS.indexOf(a as string) - BANDS.indexOf(b as string) : undefined,\r
      sortOrder: s.descending ? 'desc' : 'asc',\r
    },\r
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  ];\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <CheckBox label="In their own order" x-model={() => s.own} />\r
        <CheckBox label="Descending" x-model={() => s.descending} />\r
      </Stack>\r
      <PivotGrid class="pg-own-order" style="block-size: 18rem" data={sales} fields={fields} label="Sales by region and band" />\r
    </>\r
  );\r
}\r
`,y=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, PivotGrid, type PivotGridField } from '@motifx-community/ui';\r
import { ordersSource, type Order } from './orders';\r
\r
const PLACES = [\r
  { value: 'down', text: 'Customers down' },\r
  { value: 'open', text: 'Customers open' },\r
  { value: 'across', text: 'Customers across' },\r
];\r
\r
/**\r
 * A million orders on a server that computes pivots and their parts: the pivot reads the members and values in view\r
 * as it scrolls, never the whole result. Across, 100,000 customers take more room than a browser scrolls. Exported, it\r
 * is read whole, a run of rows at a time.\r
 */\r
export default function Parts() {\r
  const s = reactive({ place: 'down', members: 0, cells: 0, whole: 0, last: 0, exported: '' });\r
  let started = 0;\r
  const { source, stop } = ordersSource((e) => {\r
    if (e.kind === 'cells') s.cells++;\r
    else if (e.kind === 'whole') s.whole++;\r
    else s.members++;\r
    s.last = Math.round(e.ms);\r
  });\r
  const amount: PivotGridField<Order> = { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } };\r
  const fields = (): PivotGridField<Order>[] => {\r
    if (s.place === 'down') {\r
      return [\r
        { field: 'region', title: 'Region', area: 'row', expanded: true },\r
        { field: 'customer', title: 'Customer', area: 'row' },\r
        { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },\r
        amount,\r
      ];\r
    }\r
    // Every customer open with its years below: placed by how many stand below each part, read as the view reaches them.\r
    if (s.place === 'open') {\r
      return [\r
        { field: 'region', title: 'Region', area: 'row', expanded: true },\r
        { field: 'customer', title: 'Customer', area: 'row', expanded: true },\r
        { field: 'date', title: 'Year', type: 'date', area: 'row', groupInterval: 'year' },\r
        amount,\r
      ];\r
    }\r
    return [\r
      { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: ['year', 'quarter'] },\r
      { field: 'customer', title: 'Customer', area: 'column' },\r
      amount,\r
    ];\r
  };\r
\r
  return (\r
    <>\r
      <ButtonGroup label="Customers" items={PLACES} x-model={() => s.place} />\r
      <PivotGrid\r
        class="pg-parts"\r
        style="block-size: 26rem"\r
        dataSource={source}\r
        fields={fields}\r
        label="A million orders, read in parts"\r
        fieldPanel={{ visible: true }}\r
        export={{ formats: ['csv'], fileName: 'Orders' }}\r
        onExporting={() => (started = performance.now())}\r
        onExported={(e) => (s.exported = \`Exported \${e.rows.toLocaleString('en')} rows in \${((performance.now() - started) / 1000).toFixed(1)} s.\`)}\r
        ref={(g: PivotGrid<Order>) => g.motif.setDisposable(stop)}\r
      />\r
      <p class="pg-parts-asked" aria-live="polite">\r
        {() => \`Asked for \${s.members} parts of members and \${s.cells} of values, \${s.whole} whole pivots; the last took the server \${s.last} ms.\`}\r
      </p>\r
      <p class="pg-parts-exported">{() => s.exported}</p>\r
    </>\r
  );\r
}\r
`,b=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, Chart, PivotGrid, type PivotGridChartData, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'date', title: 'Year', type: 'date', area: 'column', groupInterval: 'year' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
const AXES = [\r
  { value: 'row', text: 'Regions along' },\r
  { value: 'column', text: 'Years along' },\r
];\r
\r
/** The pivot's cells as a chart, which follows it: open a region, and its cities stand in the chart too. */\r
export default function PivotChart() {\r
  const s = reactive({ axis: 'row' as 'row' | 'column', made: false });\r
  let charts: Record<'row' | 'column', PivotGridChartData> | null = null;\r
  // The pivot's two charts: its rows along the chart's axis, or its columns.\r
  const made = (pivot: PivotGrid<Sale>) => {\r
    charts = { row: pivot.chartData({ argumentAxis: 'row', type: 'bar' }), column: pivot.chartData({ argumentAxis: 'column', type: 'bar' }) };\r
    s.made = true;\r
  };\r
\r
  return (\r
    <>\r
      <ButtonGroup label="Chart" items={AXES} x-model={() => s.axis} />\r
      <PivotGrid class="pg-chart" style="block-size: 16rem" data={sales} fields={fields} label="Sales by region and year" ref={made} />\r
      <Chart class="pg-chart-chart" title="Sales" data={() => (s.made ? charts![s.axis].data() : [])} xField="x" series={() => (s.made ? charts![s.axis].series() : [])} />\r
    </>\r
  );\r
}\r
`,x=`import { reactive } from '@motifx/core';\r
import { PivotGrid, type PivotGridExportingEventArgs, type PivotGridField } from '@motifx-community/ui';\r
import { exportPivotGrid as exportToExcel } from '@motifx-community/ui/excel';\r
import { exportPivotGrid as exportToPdf } from '@motifx-community/ui/pdf';\r
import { useNotoSans } from './pdf-font';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'] },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 } },\r
];\r
\r
/** Saves a file through a link the browser downloads. */\r
function saveFile(blob: Blob, name: string) {\r
  const url = URL.createObjectURL(blob);\r
  const link = document.createElement('a');\r
  link.href = url;\r
  link.download = name;\r
  link.click();\r
  setTimeout(() => URL.revokeObjectURL(url), 1000);\r
}\r
\r
/** The export button at the end of the field panel, and "Export" in the menu: CSV by the pivot, Excel and PDF written in \`onExporting\`. */\r
export default function PivotExport() {\r
  const s = reactive({ saved: '' });\r
\r
  // The pivot raises onExporting for 'xlsx' and 'pdf'; the file is written here. ExcelJS and jsPDF load the first time\r
  // someone exports, so the page does not carry them until then.\r
  const onExporting = async (e: PivotGridExportingEventArgs) => {\r
    if (e.format === 'xlsx') {\r
      const { default: ExcelJS } = await import('exceljs');\r
      const workbook = new ExcelJS.Workbook();\r
      const result = await exportToExcel({ component: e.component, worksheet: workbook.addWorksheet('Sales') });\r
      const buffer = await workbook.xlsx.writeBuffer();\r
      saveFile(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Sales.xlsx');\r
      s.saved = \`Sales.xlsx: \${result.to.row} rows, \${result.to.column} columns\`;\r
    } else if (e.format === 'pdf') {\r
      const { jsPDF } = await import('jspdf');\r
      const doc = new jsPDF();\r
      await useNotoSans(doc);\r
      await exportToPdf({ jsPDFDocument: doc, component: e.component, margin: 14 });\r
      doc.save('Sales.pdf');\r
      s.saved = \`Sales.pdf: \${doc.getNumberOfPages()} pages\`;\r
    }\r
  };\r
\r
  return (\r
    <>\r
      <PivotGrid\r
        class="pg-export"\r
        style="block-size: 20rem"\r
        data={sales}\r
        fields={fields}\r
        label="Sales by region and quarter"\r
        fieldPanel={{ visible: true }}\r
        export={{ formats: ['xlsx', 'pdf', 'csv'], fileName: 'Sales' }}\r
        onExporting={onExporting}\r
        onExported={(e) => e.format === 'csv' && (s.saved = \`Sales.csv: \${e.rows} rows\`)}\r
      />\r
      <output class="pg-export-saved">{() => s.saved}</output>\r
    </>\r
  );\r
}\r
`,S=`import { PivotGrid, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row', expanded: true },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
/** A pivot on a right-to-left page: the row headers stand at the right, and Left and Right are swapped. */\r
export default function RightToLeft() {\r
  return (\r
    <div dir="rtl" style="inline-size: 100%">\r
      <PivotGrid class="pg-rtl" style="block-size: 20rem" data={sales} fields={fields} label="Sales by region and quarter, right to left" />\r
    </div>\r
  );\r
}\r
`,C=`import { reactive } from '@motifx/core';\r
import { Button, ButtonGroup, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'product', title: 'Product', area: 'column' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });\r
\r
/** Cells selected with the pointer and the keys, summed up, and copied with Ctrl+C or a button. */\r
export default function Selection() {\r
  const s = reactive({ mode: 'multiple' as 'none' | 'single' | 'multiple', count: 0, sum: 0, copied: '' });\r
  let pivot: PivotGrid<Sale> | null = null;\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <ButtonGroup\r
          label="Selection"\r
          items={[\r
            { value: 'none', text: 'None' },\r
            { value: 'single', text: 'One range' },\r
            { value: 'multiple', text: 'Several ranges' },\r
          ]}\r
          x-model={() => s.mode}\r
        />\r
        <Button text="Copy" variant="outline" onclick={() => pivot?.copy()} />\r
      </Stack>\r
      <PivotGrid\r
        class="pg-selection"\r
        style="block-size: 20rem"\r
        data={sales}\r
        fields={fields}\r
        cellSelection={() => s.mode}\r
        label="Sales whose cells can be selected and copied"\r
        onCellSelectionChanged={() => {\r
          const cells = pivot?.selectedCells ?? [];\r
          s.count = cells.length;\r
          // The members' own cells only: a total sums them again.\r
          s.sum = cells.reduce((sum, c) => sum + (c.rowKind === 'member' && c.columnKind === 'member' && typeof c.value === 'number' ? c.value : 0), 0);\r
        }}\r
        onCopying={(e) => (s.copied = e.cells ? \`\${e.cells} cells copied.\` : 'The active cell copied.')}\r
        ref={(g: PivotGrid<Sale>) => (pivot = g)}\r
      />\r
      <p class="pg-selection-note" aria-live="polite">\r
        {() => \`\${s.count} cells selected, \${number.format(s.sum)} in the members' own cells. \${s.copied}\`}\r
      </p>\r
    </>\r
  );\r
}\r
`,w=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
import { SalesServer } from './sales-server';\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'product', title: 'Product', area: 'row' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum' },\r
];\r
\r
/** A pivot a server computes: one answer per open member, and a failed answer shown with Retry. */\r
export default function Server() {\r
  const s = reactive({ answers: 0, open: 0 });\r
  const server = new SalesServer(makeSales(100000), (options) => {\r
    s.answers++;\r
    s.open = Array.isArray(options.expandedRows) ? options.expandedRows.length : 0;\r
  });\r
  const sales = new data.DataSource<Sale, number>({ adapter: server });\r
  let grid: PivotGrid<Sale> | null = null;\r
\r
  return (\r
    <>\r
      <PivotGrid\r
        class="pg-server"\r
        style="block-size: 24rem"\r
        dataSource={sales}\r
        fields={fields}\r
        label="Sales computed on the server"\r
        ref={(g: PivotGrid<Sale>) => (grid = g)}\r
      />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Fail the next answer" variant="outline" onclick={() => server.failNext()} />\r
        <Button text="Load again" variant="outline" onclick={() => grid?.refresh()} />\r
        <output class="pg-server-answers">{() => \`Answers: \${s.answers} · open members in the last: \${s.open}\`}</output>\r
      </Stack>\r
    </>\r
  );\r
}\r
`,T=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const ORDERS = [\r
  { value: 'value', text: 'By value' },\r
  { value: 'text', text: 'By text' },\r
  { value: 'summary', text: 'By amount' },\r
];\r
\r
/** The months in their order, by their names, or by their total amount. */\r
export default function Sorting() {\r
  const s = reactive({ order: 'value', descending: false });\r
  const fields = (): PivotGridField<Sale>[] => [\r
    {\r
      field: 'date',\r
      title: 'Month',\r
      type: 'date',\r
      area: 'row',\r
      groupInterval: 'month',\r
      sortBy: s.order === 'text' ? 'text' : 'value',\r
      sortBySummaryField: s.order === 'summary' ? 'Amount' : undefined,\r
      sortOrder: s.descending ? 'desc' : 'asc',\r
    },\r
    { field: 'product', title: 'Product', area: 'column' },\r
    { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  ];\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <ButtonGroup label="Months" items={ORDERS} x-model={() => s.order} />\r
        <CheckBox label="Descending" x-model={() => s.descending} />\r
      </Stack>\r
      <PivotGrid class="pg-sorting" style="block-size: 22rem" data={sales} fields={fields} label="Sales by month and product" />\r
    </>\r
  );\r
}\r
`,E=`import { reactive } from '@motifx/core';\r
import { Button, PivotGrid, Stack, type PivotGridField, type PivotGridState } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row' },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'product', title: 'Product', area: 'column' },\r
  { field: 'date', title: 'Year', type: 'date', groupInterval: 'year' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
/** What the user arranged, kept in the browser under a \`layoutKey\`, and a state saved and given back from code. */\r
export default function State() {\r
  const s = reactive({ saved: null as PivotGridState | null, shown: '' });\r
  let pivot: PivotGrid<Sale> | null = null;\r
  const show = () => {\r
    if (pivot) s.shown = JSON.stringify(pivot.state, null, 2);\r
  };\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Save the state" variant="outline" onclick={() => (s.saved = pivot?.state ?? null)} />\r
        <Button\r
          text="Give it back"\r
          variant="outline"\r
          disabled={() => !s.saved}\r
          onclick={() => {\r
            if (pivot && s.saved) pivot.state = s.saved;\r
          }}\r
        />\r
        <Button text="Start again" variant="outline" onclick={() => pivot?.resetState()} />\r
      </Stack>\r
      <PivotGrid\r
        class="pg-state"\r
        style="block-size: 20rem"\r
        data={sales}\r
        fields={fields}\r
        fieldPanel={{ visible: true }}\r
        layoutKey="docs-pivotgrid-state"\r
        label="Sales kept as they are arranged"\r
        onContentReady={show}\r
        onFieldsChanged={show}\r
        onExpanded={show}\r
        ref={(g: PivotGrid<Sale>) => (pivot = g)}\r
      />\r
      <pre class="pg-state-json" tabindex="0" aria-label="The state">\r
        {s.shown}\r
      </pre>\r
    </>\r
  );\r
}\r
`,D=`import { PivotGrid, type PivotGridCustomSummaryInfo, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
// The amount per unit over a cell's rows: both sums first, divided at the end.\r
function perUnit(info: PivotGridCustomSummaryInfo<Sale>) {\r
  const sums = info.totalValue as { amount: number; units: number };\r
  if (info.summaryProcess === 'start') info.totalValue = { amount: 0, units: 0 };\r
  else if (info.summaryProcess === 'calculate') {\r
    sums.amount += info.row!.amount;\r
    sums.units += info.row!.units;\r
  } else info.totalValue = sums.units ? sums.amount / sums.units : null;\r
}\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'product', title: 'Product', area: 'row' },\r
  { field: 'id', title: 'Sales', area: 'data', summaryType: 'count' },\r
  { field: 'city', title: 'Cities', area: 'data', summaryType: 'countDistinct' },\r
  { field: 'amount', title: 'Total', type: 'number', area: 'data', summaryType: 'sum', format: { style: 'currency', currency: 'TRY', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 } },\r
  { field: 'amount', title: 'Average', type: 'number', area: 'data', summaryType: 'avg', format: { maximumFractionDigits: 2 } },\r
  { field: 'amount', title: 'Smallest', type: 'number', area: 'data', summaryType: 'min' },\r
  { field: 'amount', title: 'Largest', type: 'number', area: 'data', summaryType: 'max' },\r
  { title: 'Per unit', area: 'data', summaryType: 'custom', calculateCustomSummary: perUnit, format: { maximumFractionDigits: 2 } },\r
];\r
\r
/** Every built-in summary of a data field, and one of its own. */\r
export default function Summaries() {\r
  return <PivotGrid class="pg-summaries" style="block-size: 18rem" data={sales} fields={fields} label="Summaries of the sales by product" />;\r
}\r
`,O=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row', expanded: true },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'product', title: 'Product', area: 'column' },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
  { field: 'units', title: 'Units', type: 'number', area: 'data', summaryType: 'sum', width: 90 },\r
];\r
\r
const sales = makeSales(20000);\r
\r
/** Row headers in a column per field or as a tree, and several data fields across the columns or down the rows. */\r
export default function Tabular() {\r
  const s = reactive({ layout: 'tabular' as 'tabular' | 'tree', area: 'column' as 'column' | 'row' });\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <ButtonGroup label="Row headers" items={[{ value: 'tabular', text: 'Tabular' }, { value: 'tree', text: 'Tree' }]} x-model={() => s.layout} />\r
        <ButtonGroup label="Data fields" items={[{ value: 'column', text: 'Across' }, { value: 'row', text: 'Down' }]} x-model={() => s.area} />\r
      </Stack>\r
      <PivotGrid\r
        class="pg-tabular"\r
        style="block-size: 26rem"\r
        data={sales}\r
        fields={fields}\r
        rowHeaderLayout={() => s.layout}\r
        dataFieldArea={() => s.area}\r
        label="Sales by city and product"\r
      />\r
    </>\r
  );\r
}\r
`,k=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, CheckBox, PivotGrid, Stack, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'region', title: 'Region', area: 'row', expanded: true },\r
  { field: 'city', title: 'City', area: 'row' },\r
  { field: 'date', title: 'Date', type: 'date', area: 'column', groupInterval: ['year', 'quarter'], expanded: true },\r
  { field: 'amount', title: 'Amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 } },\r
];\r
\r
const PLACES = [\r
  { value: 'none', text: 'After' },\r
  { value: 'rows', text: 'Before, rows' },\r
  { value: 'columns', text: 'Before, columns' },\r
  { value: 'both', text: 'Before, both' },\r
];\r
\r
/** The totals of open members and the grand totals, each switched on its own, after their members or before them. */\r
export default function Totals() {\r
  const s = reactive({ rowTotals: true, columnTotals: true, rowGrand: true, columnGrand: true, prior: 'none' as 'none' | 'rows' | 'columns' | 'both' });\r
\r
  return (\r
    <>\r
      <Stack orientation="horizontal" wrap align="center">\r
        <CheckBox label="Row totals" x-model={() => s.rowTotals} />\r
        <CheckBox label="Column totals" x-model={() => s.columnTotals} />\r
        <CheckBox label="Grand total row" x-model={() => s.rowGrand} />\r
        <CheckBox label="Grand total column" x-model={() => s.columnGrand} />\r
      </Stack>\r
      <ButtonGroup label="Totals" items={PLACES} x-model={() => s.prior} />\r
      <PivotGrid\r
        class="pg-totals"\r
        style="block-size: 22rem"\r
        data={sales}\r
        fields={fields}\r
        showRowTotals={() => s.rowTotals}\r
        showColumnTotals={() => s.columnTotals}\r
        showRowGrandTotals={() => s.rowGrand}\r
        showColumnGrandTotals={() => s.columnGrand}\r
        showTotalsPrior={() => s.prior}\r
        label="Sales by region and quarter"\r
      />\r
    </>\r
  );\r
}\r
`,A=`import { PivotGrid, type PivotGridField } from '@motifx-community/ui';\r
import { makeSales, type Sale } from './sales';\r
\r
const sales = makeSales(20000);\r
\r
const amount = (more: Partial<PivotGridField<Sale>>): PivotGridField<Sale> => ({ field: 'amount', type: 'number', area: 'data', summaryType: 'sum', format: { maximumFractionDigits: 0 }, ...more });\r
\r
// Down the months of each year: the change from the month before, and the year so far.\r
const fields: PivotGridField<Sale>[] = [\r
  { field: 'date', title: 'Date', type: 'date', area: 'row', groupInterval: ['year', 'month'], expanded: true },\r
  amount({ title: 'Amount' }),\r
  amount({ name: 'change', title: 'Change', summaryDisplayMode: 'absoluteVariation', displayAlong: 'row' }),\r
  amount({ name: 'changePercent', title: 'Change %', summaryDisplayMode: 'percentVariation', displayAlong: 'row', format: undefined }),\r
  amount({ name: 'soFar', title: 'Year so far', runningTotal: 'row' }),\r
  amount({ name: 'shareSoFar', title: 'Share of the year so far', runningTotal: 'row', summaryDisplayMode: 'percentOfRowParent', format: undefined }),\r
];\r
\r
/** Changes from the month before and running totals through each year. */\r
export default function Variation() {\r
  return <PivotGrid class="pg-variation" style="block-size: 24rem" data={sales} fields={fields} label="Monthly amounts, their changes and the year so far" />;\r
}\r
`,j=`import { data } from '@motifx-community/data';\r
import type { Order } from './orders';\r
\r
/**\r
 * A server in a worker: a million orders of 100,000 customers over two years, and the pivot endpoint the REST adapter\r
 * asks, answering whole pivots and the parts a view reads (\`kind\`) with the data layer's own memory engine. As a\r
 * database would, it finds the orders of regions or of customers by an index, and keeps the members it ordered for a\r
 * while, so the next part of a long list is taken from them.\r
 */\r
const REGIONS = ['Marmara', 'Aegean', 'Mediterranean', 'Central Anatolia', 'Black Sea', 'Eastern Anatolia', 'Southeastern Anatolia', 'Thrace'];\r
const ctx: data.EvaluateContext = { locale: 'en-US', fields: { date: 'date' } };\r
\r
const NAMES = Array.from({ length: 100_000 }, (_, c) => \`Customer \${String(c).padStart(6, '0')}\`);\r
const DAYS = Array.from({ length: 731 }, (_, d) => {\r
  const day = new Date(2024, 0, 1 + d);\r
  return \`\${day.getFullYear()}-\${String(day.getMonth() + 1).padStart(2, '0')}-\${String(day.getDate()).padStart(2, '0')}\`;\r
});\r
const orders: Order[] = Array.from({ length: 1_000_000 }, (_, i) => {\r
  const customer = (i * 7919) % 100_000;\r
  return { id: i + 1, region: REGIONS[customer % REGIONS.length], customer: NAMES[customer], date: DAYS[(i * 13) % 731], amount: ((i * 104_729) % 90_000) / 100 };\r
});\r
\r
/** The orders by the value of a field, for the fields an index is kept on. */\r
const INDEXED: readonly string[] = ['region', 'customer'];\r
const indexes = new Map<string, Map<unknown, Order[]>>();\r
\r
function indexOf(field: string): Map<unknown, Order[]> | null {\r
  if (!INDEXED.includes(field)) return null;\r
  let index = indexes.get(field);\r
  if (!index) {\r
    index = new Map();\r
    for (const order of orders) {\r
      const key = order[field as keyof Order];\r
      let list = index.get(key);\r
      if (!list) index.set(key, (list = []));\r
      list.push(order);\r
    }\r
    indexes.set(field, index);\r
  }\r
  return index;\r
}\r
\r
/**\r
 * The orders under the members of these paths, found by the index of the deepest level every path reaches; \`null\`\r
 * where none can tell (a total, an interval, no index).\r
 */\r
function under(levels: readonly data.PivotLevel<Order>[], paths: readonly (readonly unknown[])[]): Order[] | null {\r
  if (!paths.length) return null;\r
  const reached = Math.min(...paths.map((path) => path.length));\r
  for (let k = Math.min(reached, levels.length) - 1; k >= 0; k--) {\r
    const level = levels[k];\r
    const index = level.interval === undefined && !level.value ? indexOf(String(level.field)) : null;\r
    if (index) return [...new Set(paths.map((path) => path[k]))].flatMap((key) => index.get(key) ?? []);\r
  }\r
  return null;\r
}\r
\r
/** Every member of a parent, ordered, by what was asked: the parts of a long list are taken from it, and counted. */\r
const ordered = new Map<string, data.PivotSliceResult>();\r
const LONG = 1000;\r
\r
/** The children of these members, ordered: the lists not kept in one pass over their orders; the long ones are kept. */\r
function lists(asked: Omit<data.PivotMembersOptions<Order>, 'slices'>, parents: readonly (readonly unknown[])[]): data.PivotSliceResult[] {\r
  const { levels, filter, keep, measures, sortBySummary, nonEmpty = false, childCounts = false, descendants = 0 } = asked;\r
  const same = JSON.stringify([levels, filter, keep, measures, sortBySummary, nonEmpty, childCounts, descendants]);\r
  const ids = parents.map((parent) => same + JSON.stringify(parent));\r
  const found = new Map<string, data.PivotSliceResult>();\r
  const missing = new Map<string, readonly unknown[]>();\r
  ids.forEach((id, i) => {\r
    const kept = ordered.get(id);\r
    if (kept) found.set(id, kept);\r
    else missing.set(id, parents[i]);\r
  });\r
  if (missing.size) {\r
    const slices = [...missing.values()].map((parent) => ({ parent }));\r
    const read = data.pivotMembers(under(levels, slices.map((s) => s.parent)) ?? orders, { ...asked, slices }, ctx).slices;\r
    [...missing.keys()].forEach((id, i) => {\r
      found.set(id, read[i]);\r
      if (read[i].total >= LONG) ordered.set(id, read[i]);\r
      if (ordered.size > 64) ordered.delete(ordered.keys().next().value!);\r
    });\r
  }\r
  return ids.map((id) => found.get(id)!);\r
}\r
\r
function members(o: data.PivotMembersOptions<Order>): data.PivotMembersResult {\r
  if (o.find?.length) return data.pivotMembers(under(o.levels, o.slices.map((s) => s.parent)) ?? orders, o, ctx);\r
  const all = lists(o, o.slices.map((slice) => slice.parent));\r
  return {\r
    slices: o.slices.map(({ parent, skip = 0, take }, i) => ({ parent, total: all[i].total, members: all[i].members.slice(skip, take === undefined ? undefined : skip + take) })),\r
  };\r
}\r
\r
/** How many members stand below each part of the children of members open by default. */\r
function blocks(o: data.PivotBlocksOptions<Order>): data.PivotBlocksResult {\r
  const all = lists({ ...o, descendants: o.depth }, o.parents);\r
  return {\r
    blocks: o.parents.map((parent, i) => {\r
      const { total, members } = all[i];\r
      const size = o.size ?? Math.max(1, total);\r
      const counts = Array.from({ length: Math.ceil(total / size) }, (_, n) => {\r
        const part = members.slice(n * size, (n + 1) * size);\r
        return [part.length, ...Array.from({ length: o.depth }, (_, level) => part.reduce((sum, m) => sum + (m.descendants?.[level] ?? 0), 0))];\r
      });\r
      return { parent, total, counts };\r
    }),\r
  };\r
}\r
\r
function answer(body: Record<string, unknown>): unknown {\r
  switch (body.kind) {\r
    case 'members':\r
      return members(body as unknown as data.PivotMembersOptions<Order>);\r
    case 'counts': {\r
      const o = body as unknown as data.PivotCountsOptions<Order>;\r
      const r = data.pivotCounts(under(o.levels, o.paths) ?? orders, o, ctx);\r
      return { counts: o.paths.map((path) => ({ path, count: r.childCount(path) })) };\r
    }\r
    case 'blocks':\r
      return blocks(body as unknown as data.PivotBlocksOptions<Order>);\r
    case 'cells': {\r
      const o = body as unknown as data.PivotCellsOptions<Order>;\r
      // The orders of one axis's members hold every crossing: those of the axis that has fewer are counted. A running\r
      // total adds up the siblings too, in an order that may read their totals: the orders under the members' parents on\r
      // its axis, and all of them across it.\r
      const along = new Set(o.running?.map((r) => r.axis));\r
      const parents = (paths: readonly (readonly unknown[])[]) => paths.map((p) => p.slice(0, -1));\r
      const byRows = along.has('columns') ? null : under(o.rows, along.has('rows') ? parents(o.rowPaths) : o.rowPaths);\r
      const byColumns = along.has('rows') ? null : under(o.columns, along.has('columns') ? parents(o.columnPaths) : o.columnPaths);\r
      const rows = byRows && byColumns ? (byRows.length <= byColumns.length ? byRows : byColumns) : (byRows ?? byColumns ?? orders);\r
      // As a server answers: the crossings some order falls in, with the running totals asked for.\r
      return data.pivotCellGroups(rows, o, ctx);\r
    }\r
    default:\r
      return data.pivotGroups(orders, body as data.PivotLoadOptions, ctx);\r
  }\r
}\r
\r
self.onmessage = (e: MessageEvent<{ id: number; body: string }>) => {\r
  const started = performance.now();\r
  const body = JSON.stringify(answer(JSON.parse(e.data.body) as Record<string, unknown>));\r
  self.postMessage({ id: e.data.id, body, ms: performance.now() - started });\r
};\r
`,M=`import { data } from '@motifx-community/data';\r
\r
export type Order = { id: number; region: string; customer: string; date: string; amount: number };\r
\r
/** A request the pivot sent: its kind (\`whole\` for a whole pivot) and how long the server took. */\r
export interface Asked {\r
  kind: 'whole' | 'members' | 'counts' | 'cells' | 'blocks';\r
  ms: number;\r
}\r
\r
/** A request waiting for the server. */\r
interface Job {\r
  id: number;\r
  body: string;\r
  done: (response: Response) => void;\r
  failed: (reason: unknown) => void;\r
}\r
\r
/**\r
 * A data source over the orders of a server in a worker: a REST adapter whose endpoint computes pivots and their parts,\r
 * its requests carried to the worker in place of the network. The server answers one request at a time; a request let\r
 * go of (its \`signal\`) fails at once, and is not sent if its turn has not come. \`asked\` hears each one answered.\r
 */\r
export function ordersSource(asked: (e: Asked) => void): { source: data.DataSource<Order, number>; stop: () => void } {\r
  const worker = new Worker(new URL('./orders-worker.ts', import.meta.url), { type: 'module' });\r
  const queue: Job[] = [];\r
  let busy: Job | null = null;\r
  let next = 0;\r
  const send = () => {\r
    if (busy || !queue.length) return;\r
    busy = queue.shift()!;\r
    worker.postMessage({ id: busy.id, body: busy.body });\r
  };\r
  worker.onmessage = (e: MessageEvent<{ id: number; body: string; ms: number }>) => {\r
    const job = busy!;\r
    busy = null;\r
    asked({ kind: (JSON.parse(job.body) as { kind?: Asked['kind'] }).kind ?? 'whole', ms: e.data.ms });\r
    job.done(new Response(e.data.body, { status: 200, headers: { 'content-type': 'application/json' } }));\r
    send();\r
  };\r
  const fetch = (_: string, init: RequestInit) =>\r
    new Promise<Response>((done, failed) => {\r
      const signal = init.signal;\r
      if (signal?.aborted) return failed(signal.reason);\r
      const job: Job = { id: ++next, body: String(init.body), done, failed };\r
      signal?.addEventListener(\r
        'abort',\r
        () => {\r
          const at = queue.indexOf(job);\r
          if (at >= 0) queue.splice(at, 1);\r
          failed(signal.reason);\r
        },\r
        { once: true },\r
      );\r
      queue.push(job);\r
      send();\r
    });\r
  const adapter = new data.RestAdapter<Order, number>({ url: '/orders', key: 'id', fields: { date: 'date' }, pivot: { url: '/orders/pivot', blocks: true }, fetch });\r
  return { source: new data.DataSource<Order, number>({ adapter }), stop: () => worker.terminate() };\r
}\r
`,N=`import type { jsPDF } from 'jspdf';\r
\r
// jsPDF's own fonts write Latin-1 only: "İzmir" and "Muğla" need a font that has their letters.\r
const FONT = 'https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans@0.2.3/';\r
let font: Promise<{ regular: string; bold: string }> | null = null;\r
\r
async function base64(url: string): Promise<string> {\r
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());\r
  let text = '';\r
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));\r
  return btoa(text);\r
}\r
\r
/** Noto Sans in the document, fetched once; without the network the document keeps jsPDF's own font. */\r
export async function useNotoSans(doc: jsPDF) {\r
  font ??= Promise.all([base64(\`\${FONT}NotoSans_400Regular.ttf\`), base64(\`\${FONT}NotoSans_700Bold.ttf\`)]).then(([regular, bold]) => ({ regular, bold }));\r
  try {\r
    const { regular, bold } = await font;\r
    doc.addFileToVFS('NotoSans-Regular.ttf', regular);\r
    doc.addFont('NotoSans-Regular.ttf', 'NotoSans', 'normal');\r
    doc.addFileToVFS('NotoSans-Bold.ttf', bold);\r
    doc.addFont('NotoSans-Bold.ttf', 'NotoSans', 'bold');\r
    doc.setFont('NotoSans', 'normal');\r
  } catch {\r
    font = null;\r
  }\r
}\r
`,P=`import { data } from '@motifx-community/data';\r
import type { Sale } from './sales';\r
\r
/**\r
 * Sales in memory acting as a server that computes pivots (\`capabilities.pivot\`): it answers a little later, computes\r
 * the children of the open members only, and can fail its next answer.\r
 */\r
export class SalesServer extends data.ArrayAdapter<Sale, number> {\r
  private failing = false;\r
\r
  constructor(\r
    private readonly sales: Sale[],\r
    private readonly asked: (options: data.PivotLoadOptions<Sale>) => void,\r
  ) {\r
    super({ data: sales, key: 'id' });\r
  }\r
\r
  failNext() {\r
    this.failing = true;\r
  }\r
\r
  protected override backendCapabilities(): data.Capabilities {\r
    return { ...super.backendCapabilities(), pivot: true };\r
  }\r
\r
  protected override async loadPivotGroups(options: data.PivotLoadOptions<Sale>): Promise<unknown> {\r
    this.asked(options);\r
    await new Promise((done) => setTimeout(done, 400));\r
    if (this.failing) {\r
      this.failing = false;\r
      throw new Error('The sales service did not answer.');\r
    }\r
    return data.pivotGroups(this.sales, options);\r
  }\r
}\r
`,F=`export type Sale = { id: number; region: string; city: string; product: string; date: string; amount: number; units: number };\r
\r
const PLACES: [string, string][] = [\r
  ['Marmara', 'İstanbul'],\r
  ['Marmara', 'Bursa'],\r
  ['Central Anatolia', 'Ankara'],\r
  ['Central Anatolia', 'Konya'],\r
  ['Aegean', 'İzmir'],\r
  ['Aegean', 'Muğla'],\r
  ['Black Sea', 'Trabzon'],\r
  ['Mediterranean', 'Antalya'],\r
];\r
const PRODUCTS = ['Tea', 'Coffee', 'Hazelnuts', 'Figs', 'Olive oil'];\r
\r
/** Sales spread over the places, the products and the days of 2024 and 2025; the same rows every time. */\r
export function makeSales(count: number): Sale[] {\r
  return Array.from({ length: count }, (_, i) => {\r
    const [region, city] = PLACES[(i * 7) % PLACES.length];\r
    const day = new Date(2024, 0, 1 + ((i * 13) % 731));\r
    return {\r
      id: i + 1,\r
      region,\r
      city,\r
      product: PRODUCTS[(i * 3) % PRODUCTS.length],\r
      date: \`\${day.getFullYear()}-\${String(day.getMonth() + 1).padStart(2, '0')}-\${String(day.getDate()).padStart(2, '0')}\`,\r
      amount: ((i * 7919) % 50000) / 100,\r
      units: 1 + ((i * 31) % 12),\r
    };\r
  });\r
}\r
`;export{o as A,p as C,l as D,u as E,t as F,e as I,i as M,r as N,c as O,n as P,m as S,d as T,y as _,j as a,g as b,O as c,T as d,w as f,b as g,x as h,M as i,a as j,s as k,D as l,S as m,P as n,A as o,C as p,N as r,k as s,F as t,E as u,v,f as w,h as x,_ as y};