import{Qn as e,_r as t}from"./next-id-BwNDjCpS.js";import{x as n}from"./glyphs-MxhD9p1K.js";import{t as r}from"./read-item-field-BN0PvGTN.js";import{t as i}from"./dist-BVi24gaN.js";import{t as a}from"./DataGrid-CVjz1WHt.js";var o=class extends a{ownChange=!1;started=!1;constructor(e){super(e);let t=this.props??{};t.expandedKeys!==void 0&&this.bindProperty(`expandedKeys`,t.expandedKeys),t.filterMode!==void 0&&this.bindProperty(`filterMode`,t.filterMode),t.recursiveSelection!==void 0&&this.bindProperty(`recursiveSelection`,t.recursiveSelection),t.deleteMode!==void 0&&this.bindProperty(`deleteMode`,t.deleteMode),t.nodeSummary!==void 0&&this.bindProperty(`nodeSummary`,t.nodeSummary),this.restoreKeptTree()&&this.treeToggled(),this.started=!0}get deleteMode(){return this.peekProperty(`deleteMode`)??`cascade`}set deleteMode(e){this.assignProperty(`deleteMode`,e)}addChildRow(e,t={}){let n=this.props?.parentField;return this.expandRow(e),this.addRow({...t,[typeof n==`string`?n:`parentId`]:e})}moveNode(e,t,n){let r=this.treeNodeOfKey(e),i=r?this.rowOfTreeNode(r):void 0,a=t==null,o=a?null:this.treeNodeOfKey(t);if(i===void 0||!a&&!o)return Promise.resolve(!1);let s=(o?o.children:this.treeRoots()).filter(e=>e!==r),c=n===void 0?s.length:Math.max(0,Math.min(s.length,Math.floor(n)));return this.moveTreeRow(i,o?this.rowOfTreeNode(o):void 0,c<s.length?this.rowOfTreeNode(s[c]):void 0)}get onRowReordering(){return this.treeMoveEvents.reordering}get onRowReordered(){return this.treeMoveEvents.reordered}async deleteRows(e){let t=[],n=new Set,r=e=>{let r=this.treeRowKey(e);r!==void 0&&n.has(r)||(n.add(r),t.push(e))},i=!1;for(let t of e){let e=this.treeNodeOfKey(this.treeRowKey(t));if(!e||!e.children.length){r(t);continue}if(this.deleteMode===`restrict`){i=!0;continue}r(t);let n=[...e.children];for(;n.length;){let e=n.pop(),t=this.rowOfTreeNode(e);t!==void 0&&r(t),n.push(...e.children)}}return i&&this.announceText(`gridDeleteHasChildren`),t.length?super.deleteRows(t):!1}createActions(){let e=super.createActions(),t=e.remove,r=t.disabled,i=e=>!!this.treeNodeOfKey(this.treeRowKey(e))?.children.length;return e.remove={...t,disabled:(e,t)=>(typeof r==`function`?r(e,t):!!r)||this.deleteMode===`restrict`&&i(e)},e.addChild={id:`addChild`,text:()=>this.uiText(`gridAddChildRow`),multiple:!1,icon:()=>n(),visible:(e,t)=>!t.isRemoved&&!t.isNew,disabled:(e,t)=>t.isSaving,onclick:e=>void this.addChildRow(this.treeRowKey(e))},e}get nodeSummary(){return this.peekProperty(`nodeSummary`)??[]}set nodeSummary(e){this.assignProperty(`nodeSummary`,e)}get recursiveSelection(){return!!this.peekProperty(`recursiveSelection`)}set recursiveSelection(e){this.assignProperty(`recursiveSelection`,e)}getSelectedRowKeys(e=`all`){return this.treeSelectedKeys(e)}get filterMode(){return this.peekProperty(`filterMode`)??`withAncestors`}set filterMode(e){this.assignProperty(`filterMode`,e)}onConfigured(){super.onConfigured(),this.class.add(`mx-tree-list`)}get expandedKeys(){return this.treeOpenKeys()}set expandedKeys(e){this.assignProperty(`expandedKeys`,e)}expandRow(e){return this.setTreeRowOpen(e,!0)}collapseRow(e){return this.setTreeRowOpen(e,!1)}isRowExpanded(e){return this.isTreeRowOpen(e)}expandAll(){this.setTreeAllOpen(!0)}collapseAll(){this.setTreeAllOpen(!1)}reloadRows(){this.reloadTree()}getNode(e){let t=this.treeNodeOfKey(e),n=t?this.rowOfTreeNode(t):void 0;if(!t||n===void 0)return null;let r=e=>{let t=this.rowOfTreeNode(e);return t===void 0?void 0:this.treeRowKey(t)};return{key:this.treeRowKey(n),row:n,level:t.level,parentKey:t.parent?r(t.parent):null,childKeys:t.children.map(r),hasChildren:this.treeNodeCanOpen(t),expanded:this.isTreeRowOpen(this.treeRowKey(n))}}treeSetup(n){let a=n;a.rowKey===void 0&&(a.rowKey=`id`);let o=a.rowKey,s=e=>typeof o==`function`?o(e):r(e,o,`id`),c=t(()=>e(a.dataSource)),l=c&&c.loadMode!==`all`?c:null;l&&(a.dataSource=void 0,a.rows=[]);let u=typeof a.parentField==`string`?a.parentField:`parentId`,d=a.loadChildren,f=new WeakMap,p=e=>typeof e==`object`&&!!e,m=!1,h=[],g=null,_=[],v=[],y=null,b=null,x=(e,t,n)=>{let i=[];for(let n=e.length-1;n>=0;n--)i.push({row:e[n],parent:t});for(;i.length;){let{row:e,parent:t}=i.pop();if(p(e)&&(t===void 0?f.delete(e):f.set(e,t)),n.push(e),!m)continue;let o=r(e,a.childrenField,`children`);if(Array.isArray(o))for(let t=o.length-1;t>=0;t--)i.push({row:o[t],parent:e})}},S=e=>l.adapter.load({filter:i.and(l.filter,e),sort:l.sort}).then(e=>e.rows),C=l||d?{hasChildren:e=>{let t=r(e,a.hasChildrenField,`hasChildren`);return typeof t==`boolean`?t:void 0},load:e=>d?Promise.resolve(d(e)):S(i.where(u,`=`,s(e))),add:(e,t)=>{let n=[];x(t,e,n),_.push(...n),y?.push(...n)},ready:()=>l?g??=S(a.rootValue===void 0?i.where(u,`isblank`):i.where(u,`=`,a.rootValue)).then(e=>{h=e,y=null},e=>{throw g=null,e}):Promise.resolve(),clear:()=>{h=[],g=null,_=[],y=null}}:void 0;return{autoExpandAll:!!a.autoExpandAll,treeColumn:a.treeColumn,lazy:C,filterMode:()=>this.filterMode,recursiveSelection:()=>this.recursiveSelection,nodeSummary:()=>this.nodeSummary,writes:l?.adapter,rows:e=>{if(v=e,y&&b===e)return y;m=!l&&a.parentField===void 0&&(a.childrenField!==void 0||!e.some(e=>r(e,void 0,`parentId`)!==void 0));let t;if(l)t=h.slice();else if(m)x(e,void 0,t=[]);else if(_.length)t=e.slice();else return y=b=null,e;return t.push(..._),y=t,b=e,t},parentKey:e=>{let t=r(e,a.parentField,`parentId`);if(!m&&t!=null)return a.rootValue!==void 0&&t===a.rootValue?null:t;let n=p(e)?f.get(e):void 0;return n===void 0?m&&t!==void 0?t:null:s(n)},inserted:e=>{if(!y||l)return;if(!m){v.push(e);return}let t=r(e,a.parentField,`parentId`),n=t==null?void 0:y.find(n=>n!==e&&s(n)===t);if(n===void 0||!p(n)){v.push(e);return}p(e)&&f.set(e,n);let i=r(n,a.childrenField,`children`);Array.isArray(i)?i.push(e):typeof(a.childrenField??`children`)==`string`&&(n[a.childrenField??`children`]=[e])},move:async(e,t,n)=>{let i=t===void 0?a.rootValue??null:s(t),o=t=>{let n=t.indexOf(e);return n>=0&&t.splice(n,1),n>=0},c=t=>{let r=n===void 0?-1:t.indexOf(n);r>=0?t.splice(r,0,e):t.push(e)};if(m&&!l){let n=a.childrenField??`children`,i=e=>{if(e===void 0)return v;let t=r(e,a.childrenField,`children`);if(Array.isArray(t))return t;if(typeof n!=`string`||!p(e))return null;let i=[];return e[n]=i,i},s=i(t);if(!s)throw Error(`TreeList: childrenField is a function, so a row cannot go below another`);let l=i(p(e)?f.get(e):void 0);l&&o(l),c(s)}else{if(typeof a.parentField==`function`)throw Error(`TreeList: parentField is a function, so a row cannot change its parent`);if(l&&await l.adapter.update(s(e),{[u]:i}),e[u]=i,l){let e=h;o(e)||o(_),c(n!==void 0&&e.includes(n)||t===void 0?e:_)}else{let t=v.includes(e)?v:_;o(t),c(t)}}y=b=null},removed:e=>{if(!y||l)return;let t=_.findIndex(t=>s(t)===e);t>=0&&_.splice(t,1);let n=[v];for(;n.length;){let t=n.pop(),i=t.findIndex(t=>s(t)===e);if(i>=0){t.splice(i,1);return}if(!m)return;for(let e of t){let t=r(e,a.childrenField,`children`);Array.isArray(t)&&n.push(t)}}}}}applyProperty(e,n){super.applyProperty(e,n),e===`expandedKeys`&&!this.ownChange&&this.setTreeOpenKeys(n??[]),e===`filterMode`&&this.started&&t(()=>this.rowsFiltered)&&this.refreshTreeRows(),e===`deleteMode`&&this.started&&this.refreshActions(),e===`nodeSummary`&&this.treeSummariesChanged()}treeToggled(){this.ownChange=!0;try{this.changeProperty(`expandedKeys`,this.treeOpenKeys())}finally{this.ownChange=!1}}},s=`import { TreeList, type GridSummary, type TreeListNodeSummaryItem } from '@motifx-community/ui';\r
import { BUDGET, columns, type Task } from './budget';\r
\r
/** Each row with rows below it shows their hours, cost and number of tasks; the totals row counts the whole project. */\r
export default function BudgetTree() {\r
  // A copy: an edit here does not reach the other examples.\r
  const tasks = BUDGET.map((t) => ({ ...t }));\r
  const nodeSummary: TreeListNodeSummaryItem<Task>[] = [\r
    { column: 'hours' },\r
    { column: 'cost' },\r
    { column: 'owner', summaryType: 'count', leavesOnly: true, displayFormat: '{0} tasks' },\r
  ];\r
  const summary: GridSummary<Task> = {\r
    totalItems: [\r
      { column: 'hours', summaryType: 'sum' },\r
      { column: 'cost', summaryType: 'sum' },\r
    ],\r
  };\r
  return (\r
    <TreeList\r
      class="tl-budget"\r
      style="block-size: 30rem"\r
      rows={tasks}\r
      autoExpandAll\r
      columns={columns}\r
      label="Project budget"\r
      locale="en"\r
      nodeSummary={nodeSummary}\r
      summary={summary}\r
      settings={{ editable: true, editMode: 'cell' }}\r
    />\r
  );\r
}\r
`,c=`import { reactive } from '@motifx/core';\r
import { TreeList, type GridColumn, type GridRowReorderedEventArgs } from '@motifx-community/ui';\r
import { STAFF, type Person } from './staff';\r
\r
const columns: GridColumn<Person>[] = [\r
  { field: 'name', title: 'Name', width: 220, flex: 1 },\r
  { field: 'title', title: 'Title', width: 170 },\r
  { field: 'managerId', title: 'Manager ID', type: 'number', width: 120 },\r
];\r
\r
/** Rows dragged beside other rows or onto a row, or moved with the keys; the list moves them in the data. */\r
export default function DragTree() {\r
  // A copy: the other examples show the staff as given.\r
  const staff = STAFF.map((p) => ({ ...p }));\r
  const s = reactive({ note: 'Drag a row by its handle, or use Ctrl+Shift+Up / Down and Alt+Shift+Right / Left.' });\r
  const told = (e: GridRowReorderedEventArgs<Person>) => {\r
    const parent = staff.find((p) => p.id === e.parentKey);\r
    s.note = \`\${e.row.name} moved \${parent ? \`below \${parent.name}\` : 'to the top'}, place \${e.index + 1}.\`;\r
  };\r
  return (\r
    <div style="display: grid; gap: var(--mx-space-3)">\r
      <TreeList\r
        class="tl-drag"\r
        style="block-size: 26rem"\r
        rows={staff}\r
        parentField="managerId"\r
        autoExpandAll\r
        columns={columns}\r
        label="Staff to move"\r
        locale="en"\r
        settings={{ sortable: false }}\r
        rowDragging={{ allowReordering: true, allowDropInsideItem: true }}\r
        onRowReordering={(e) => {\r
          // The chief executive stays at the top.\r
          if (e.row.id === 1 && e.parentKey !== null) e.cancel = true;\r
        }}\r
        onRowReordered={told}\r
      />\r
      <output class="tl-drag-note">{() => s.note}</output>\r
    </div>\r
  );\r
}\r
`,l=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, TreeList, type GridColumn, type TreeListDeleteMode } from '@motifx-community/ui';\r
import { STAFF, type Person } from './staff';\r
\r
const columns: GridColumn<Person>[] = [\r
  { field: 'name', title: 'Name', width: 180, flex: 1 },\r
  { field: 'title', title: 'Title', width: 130 },\r
  { field: 'managerId', title: 'Manager ID', type: 'number', width: 120 },\r
];\r
\r
/** Rows added below a row, deleted with their branch or refused, and moved by a new parent key. */\r
export default function EditTree() {\r
  // A copy: the other examples show the staff as given.\r
  const staff = STAFF.map((p) => ({ ...p }));\r
  let next = staff.length + 1;\r
  const s = reactive({ mode: 'cascade' as TreeListDeleteMode });\r
  return (\r
    <div style="display: grid; gap: var(--mx-space-3)">\r
      <ButtonGroup\r
        label="Delete mode"\r
        size="sm"\r
        selection="single"\r
        items={[\r
          { value: 'cascade', text: 'Cascade' },\r
          { value: 'restrict', text: 'Restrict' },\r
        ]}\r
        value={() => s.mode}\r
        onValueChanged={(e: { value: unknown }) => (s.mode = (e.value as TreeListDeleteMode) ?? 'cascade')}\r
      />\r
      <TreeList\r
        class="tl-edit"\r
        style="block-size: 26rem"\r
        rows={staff}\r
        parentField="managerId"\r
        autoExpandAll\r
        columns={columns}\r
        label="Staff to edit"\r
        locale="en"\r
        deleteMode={() => s.mode}\r
        newRow={{ create: () => ({ id: next++, name: 'New person', title: '', department: '', hired: new Date() }) }}\r
        actions={['addChild', 'edit', 'remove']}\r
        settings={{ editable: true }}\r
      />\r
    </div>\r
  );\r
}\r
`,u=`import { reactive } from '@motifx/core';\r
import { CheckBox, TreeList, type GridExportingEventArgs } from '@motifx-community/ui';\r
import { exportDataGrid as toExcel } from '@motifx-community/ui/excel';\r
import { exportDataGrid as toPdf } from '@motifx-community/ui/pdf';\r
import { BUDGET, columns } from './budget';\r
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
/**\r
 * The toolbar's export menu writes the tree to Excel (its levels fold) and PDF, with the closed rows or without them.\r
 * \`layoutKey\` keeps the open rows, the sort, the filters, the columns and the selection for the next visit.\r
 */\r
export default function ExportTree() {\r
  const s = reactive({ closed: false, saved: '' });\r
  // ExcelJS and jsPDF load the first time someone exports.\r
  const onExporting = async (e: GridExportingEventArgs) => {\r
    const collapsedRows = s.closed;\r
    if (e.format === 'xlsx') {\r
      const { default: ExcelJS } = await import('exceljs');\r
      const workbook = new ExcelJS.Workbook();\r
      const range = await toExcel({ component: e.component, worksheet: workbook.addWorksheet('Budget'), collapsedRows });\r
      const buffer = await workbook.xlsx.writeBuffer();\r
      saveFile(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Budget.xlsx');\r
      s.saved = \`Budget.xlsx: \${range.to.row - range.from.row} rows\`;\r
    } else if (e.format === 'pdf') {\r
      const { jsPDF } = await import('jspdf');\r
      const doc = new jsPDF();\r
      await toPdf({ jsPDFDocument: doc, component: e.component, collapsedRows, margin: 14 });\r
      doc.save('Budget.pdf');\r
      s.saved = \`Budget.pdf: \${doc.getNumberOfPages()} page(s)\`;\r
    }\r
  };\r
  return (\r
    <div style="display: grid; gap: var(--mx-space-3)">\r
      <CheckBox class="tl-export-closed" label="Include the rows below closed rows" x-model={() => s.closed} />\r
      <TreeList\r
        class="tl-export"\r
        style="block-size: 26rem"\r
        rows={BUDGET}\r
        expandedKeys={[1, 2]}\r
        columns={columns}\r
        label="Budget to export"\r
        locale="en"\r
        layoutKey="docs-treelist-budget"\r
        nodeSummary={[{ column: 'hours' }, { column: 'cost' }]}\r
        settings={{ exportButton: true, selection: 'multiple' }}\r
        export={{ formats: ['xlsx', 'pdf'] }}\r
        onExporting={onExporting}\r
      />\r
      <output class="tl-export-saved">{() => s.saved}</output>\r
    </div>\r
  );\r
}\r
`,d=`import { reactive } from '@motifx/core';\r
import { ButtonGroup, TreeList, type GridColumn, type TreeListFilterMode } from '@motifx-community/ui';\r
import { STAFF, type Person } from './staff';\r
\r
const columns: GridColumn<Person>[] = [\r
  { field: 'name', title: 'Name', width: 240, flex: 1 },\r
  { field: 'title', title: 'Title', width: 180 },\r
  { field: 'department', title: 'Department', width: 150 },\r
  { field: 'hired', title: 'Hired', type: 'date', width: 130 },\r
];\r
\r
/** The search, the filter row and the header filter, with the three ways filtered rows show. */\r
export default function Filtering() {\r
  const s = reactive({ mode: 'withAncestors' as TreeListFilterMode });\r
  return (\r
    <div style="display: grid; gap: var(--mx-space-3)">\r
      <ButtonGroup\r
        label="Filter mode"\r
        size="sm"\r
        selection="single"\r
        items={[\r
          { value: 'withAncestors', text: 'With ancestors' },\r
          { value: 'fullBranch', text: 'Full branch' },\r
          { value: 'matchOnly', text: 'Matches only' },\r
        ]}\r
        value={() => s.mode}\r
        onValueChanged={(e: { value: unknown }) => (s.mode = (e.value as TreeListFilterMode) ?? 'withAncestors')}\r
      />\r
      <TreeList\r
        class="tl-filter"\r
        style="block-size: 26rem"\r
        rows={STAFF}\r
        parentField="managerId"\r
        columns={columns}\r
        label="Staff, filtered"\r
        locale="en"\r
        filterMode={() => s.mode}\r
        searchText="lead"\r
        settings={{ searchPanel: true, filterRow: true, headerFilter: true }}\r
      />\r
    </div>\r
  );\r
}\r
`,f=`import { reactive } from '@motifx/core';\r
import { Button, TreeList, type GridColumn } from '@motifx-community/ui';\r
\r
/** A file or a folder: nested rows, a folder holds its own in \`children\`. */\r
interface Item {\r
  id: string;\r
  name: string;\r
  kind: 'folder' | 'file';\r
  size?: number;\r
  children?: Item[];\r
}\r
\r
const ITEMS: Item[] = [\r
  {\r
    id: 'src',\r
    name: 'src',\r
    kind: 'folder',\r
    children: [\r
      { id: 'src/app', name: 'app', kind: 'folder', children: [{ id: 'src/app/main.ts', name: 'main.ts', kind: 'file', size: 4200 }, { id: 'src/app/routes.ts', name: 'routes.ts', kind: 'file', size: 1800 }] },\r
      { id: 'src/index.ts', name: 'index.ts', kind: 'file', size: 640 },\r
    ],\r
  },\r
  { id: 'docs', name: 'docs', kind: 'folder', children: [{ id: 'docs/guide.md', name: 'guide.md', kind: 'file', size: 12800 }] },\r
  { id: 'package.json', name: 'package.json', kind: 'file', size: 900 },\r
];\r
\r
const columns: GridColumn<Item>[] = [\r
  { field: 'name', title: 'Name', width: 260, flex: 1 },\r
  { field: 'kind', title: 'Kind', width: 110 },\r
  { field: 'size', title: 'Size', type: 'number', width: 120, format: (v) => (v == null ? '' : \`\${Math.round(Number(v) / 100) / 10} KB\`) },\r
];\r
\r
/** Nested rows, the open folders kept in \`expandedKeys\` and opened and closed from buttons. */\r
export default function Folders() {\r
  const state = reactive({ open: ['src'] as readonly unknown[] });\r
  let list!: TreeList<Item>;\r
  return (\r
    <div style="display: grid; gap: var(--mx-space-3)">\r
      <div style="display: flex; gap: var(--mx-space-2); flex-wrap: wrap">\r
        <Button text="Expand all" onClick={() => list.expandAll()} />\r
        <Button text="Collapse all" onClick={() => list.collapseAll()} />\r
        <Button text="Open docs only" onClick={() => (state.open = ['docs'])} />\r
      </div>\r
      <TreeList\r
        ref={(x: TreeList<Item>) => (list = x)}\r
        class="tl-folders"\r
        style="block-size: 18rem"\r
        rows={ITEMS}\r
        expandedKeys={() => state.open}\r
        onRowExpanded={() => (state.open = list.expandedKeys)}\r
        onRowCollapsed={() => (state.open = list.expandedKeys)}\r
        columns={columns}\r
        label="Files"\r
        locale="en"\r
      />\r
    </div>\r
  );\r
}\r
`,p=`import { createSignal } from '@motifx/core';\r
import { Button, TreeList, type GridColumn } from '@motifx-community/ui';\r
\r
interface Unit {\r
  id: number;\r
  parentId: number | null;\r
  name: string;\r
  budget: number;\r
}\r
\r
/** Departments of 10 teams of 10 people: 111 rows each. */\r
function makeUnits(departments: number): Unit[] {\r
  const rows: Unit[] = [];\r
  let id = 0;\r
  for (let d = 1; d <= departments; d++) {\r
    const dept = ++id;\r
    rows.push({ id: dept, parentId: null, name: \`Department \${d}\`, budget: 1_000_000 });\r
    for (let t = 1; t <= 10; t++) {\r
      const team = ++id;\r
      rows.push({ id: team, parentId: dept, name: \`Team \${d}.\${t}\`, budget: 100_000 });\r
      for (let p = 1; p <= 10; p++) rows.push({ id: ++id, parentId: team, name: \`Person \${d}.\${t}.\${p}\`, budget: 10_000 });\r
    }\r
  }\r
  return rows;\r
}\r
\r
const columns: GridColumn<Unit>[] = [\r
  { field: 'name', title: 'Name', width: 260, flex: 1 },\r
  { field: 'id', title: 'No', type: 'number', width: 100 },\r
  { field: 'budget', title: 'Budget', type: 'number', width: 140, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } },\r
];\r
\r
/** Every row open: only the rows on screen are drawn. A signal holds the rows, so the array is not watched row by row. */\r
export default function LargeTree() {\r
  const rows = createSignal(makeUnits(100));\r
  let list!: TreeList<Unit>;\r
  return (\r
    <div style="display: grid; gap: var(--mx-space-3)">\r
      <div style="display: flex; gap: var(--mx-space-2); flex-wrap: wrap">\r
        <Button text="Expand all" onClick={() => list.expandAll()} />\r
        <Button text="Collapse all" onClick={() => list.collapseAll()} />\r
        <Button class="tl-large-more" text="111,000 rows" onClick={() => (rows.value = makeUnits(1000))} />\r
      </div>\r
      <TreeList ref={(x: TreeList<Unit>) => (list = x)} class="tl-large" style="block-size: 26rem" rows={() => rows.value} autoExpandAll settings={{ searchPanel: true }} columns={columns} label="Units" locale="en" />\r
    </div>\r
  );\r
}\r
`,m=`import { TreeList, type GridColumn } from '@motifx-community/ui';\r
\r
/** A file or a folder whose contents load when it first opens. */\r
interface Entry {\r
  id: string;\r
  name: string;\r
  size?: number;\r
  /** \`false\` for a file; folders do not say, so they keep their arrow until they open empty. */\r
  hasChildren?: boolean;\r
}\r
\r
const DISK: Entry[] = [\r
  { id: 'documents', name: 'Documents' },\r
  { id: 'shared', name: 'Shared' },\r
  { id: 'empty', name: 'Empty folder' },\r
  { id: 'notes.txt', name: 'notes.txt', size: 2_400, hasChildren: false },\r
];\r
\r
const CONTENTS: Record<string, Entry[]> = {\r
  documents: [\r
    { id: 'documents/reports', name: 'Reports' },\r
    { id: 'documents/plan.pdf', name: 'plan.pdf', size: 320_000, hasChildren: false },\r
  ],\r
  'documents/reports': [{ id: 'documents/reports/q1.xlsx', name: 'q1.xlsx', size: 48_000, hasChildren: false }],\r
  shared: [{ id: 'shared/team.xlsx', name: 'team.xlsx', size: 96_000, hasChildren: false }],\r
  empty: [],\r
};\r
\r
const columns: GridColumn<Entry>[] = [\r
  { field: 'name', title: 'Name', width: 260, flex: 1 },\r
  { field: 'size', title: 'Size', type: 'number', width: 120, format: (v) => (v == null ? '' : \`\${Math.round(Number(v) / 100) / 10} KB\`) },\r
];\r
\r
let sharedFailed = false;\r
\r
/** Contents that arrive after a moment; "Shared" fails once, and opening it again tries again. */\r
function loadChildren(row: Entry): Promise<Entry[]> {\r
  return new Promise((resolve, reject) =>\r
    setTimeout(() => {\r
      if (row.id === 'shared' && !sharedFailed) {\r
        sharedFailed = true;\r
        reject(new Error('The share is not reachable.'));\r
      } else resolve(CONTENTS[row.id] ?? []);\r
    }, 600),\r
  );\r
}\r
\r
/** Rows that load below a row the first time it opens. */\r
export default function LoadChildren() {\r
  return <TreeList class="tl-lazy" style="block-size: 18rem" rows={DISK} loadChildren={loadChildren} columns={columns} label="Disk" locale="en" />;\r
}\r
`,h=`import { TreeList, type GridColumn } from '@motifx-community/ui';\r
import { STAFF, type Person } from './staff';\r
\r
const columns: GridColumn<Person>[] = [\r
  { field: 'name', title: 'Name', width: 240, flex: 1 },\r
  { field: 'title', title: 'Title', width: 180 },\r
  { field: 'department', title: 'Department', width: 140 },\r
  { field: 'hired', title: 'Hired', type: 'date', width: 130 },\r
];\r
\r
/** Flat rows that name their manager, every row open, cells edited in place. */\r
export default function OrgChart() {\r
  return (\r
    <TreeList\r
      class="tl-org"\r
      style="block-size: 26rem"\r
      rows={STAFF}\r
      parentField="managerId"\r
      autoExpandAll\r
      columns={columns}\r
      label="Staff"\r
      locale="en"\r
      settings={{ editable: true }}\r
    />\r
  );\r
}\r
`,g=`import { TreeList, type GridColumn } from '@motifx-community/ui';\r
import { STAFF, type Person } from './staff';\r
\r
const columns: GridColumn<Person>[] = [\r
  { field: 'name', title: 'Name', width: 240, flex: 1 },\r
  { field: 'title', title: 'Title', width: 180 },\r
  { field: 'department', title: 'Department', width: 140 },\r
];\r
\r
/** A tree on a right-to-left page: the indent and the arrows are mirrored, and Left opens a row. */\r
export default function RightToLeft() {\r
  return (\r
    <div dir="rtl" style="inline-size: 100%">\r
      <TreeList\r
        class="tl-rtl"\r
        style="block-size: 20rem"\r
        rows={STAFF.map((person) => ({ ...person }))}\r
        parentField="managerId"\r
        expandedKeys={[1]}\r
        columns={columns}\r
        label="Staff, right to left"\r
        locale="en"\r
        settings={{ selection: 'multiple' }}\r
        recursiveSelection\r
        rowDragging={{ allowReordering: true, allowDropInsideItem: true }}\r
      />\r
    </div>\r
  );\r
}\r
`,_=`import { reactive } from '@motifx/core';\r
import { TreeList, type GridColumn } from '@motifx-community/ui';\r
import { STAFF, type Person } from './staff';\r
\r
const columns: GridColumn<Person>[] = [\r
  { field: 'name', title: 'Name', width: 240, flex: 1 },\r
  { field: 'title', title: 'Title', width: 180 },\r
  { field: 'department', title: 'Department', width: 150 },\r
];\r
\r
/** Selecting a row selects its branch; the keys read three ways. */\r
export default function SelectBranches() {\r
  const s = reactive({ all: [] as unknown[], leaves: [] as unknown[], tops: [] as unknown[] });\r
  let list!: TreeList<Person>;\r
  const read = () => {\r
    s.all = list.getSelectedRowKeys();\r
    s.leaves = list.getSelectedRowKeys('leavesOnly');\r
    s.tops = list.getSelectedRowKeys('excludeRecursive');\r
  };\r
  return (\r
    <div style="display: grid; gap: var(--mx-space-3)">\r
      <TreeList\r
        ref={(x: TreeList<Person>) => (list = x)}\r
        class="tl-select"\r
        style="block-size: 26rem"\r
        rows={STAFF}\r
        parentField="managerId"\r
        autoExpandAll\r
        recursiveSelection\r
        columns={columns}\r
        label="Staff to select"\r
        locale="en"\r
        settings={{ selection: 'multiple' }}\r
        onSelectionChanged={read}\r
      />\r
      <output class="tl-select-all">{() => \`All: \${s.all.join(', ') || 'none'}\`}</output>\r
      <output class="tl-select-leaves">{() => \`Leaves only: \${s.leaves.join(', ') || 'none'}\`}</output>\r
      <output class="tl-select-tops">{() => \`Tops of the branches: \${s.tops.join(', ') || 'none'}\`}</output>\r
    </div>\r
  );\r
}\r
`,v=`import { reactive } from '@motifx/core';\r
import { data } from '@motifx-community/data';\r
import { Button, Stack, TreeList, type GridColumn } from '@motifx-community/ui';\r
import { SlowAdapter } from '../../../shared/slow-adapter';\r
\r
interface Place {\r
  id: number;\r
  parentId: number | null;\r
  name: string;\r
  kind: 'Region' | 'City' | 'Store';\r
  sales: number;\r
  hasChildren: boolean;\r
}\r
\r
/** 10 regions of 10 cities of 99 stores: 10,010 rows on the "server". */\r
function makePlaces(): Place[] {\r
  const rows: Place[] = [];\r
  let id = 0;\r
  for (let r = 1; r <= 10; r++) {\r
    const region = ++id;\r
    rows.push({ id: region, parentId: null, name: \`Region \${r}\`, kind: 'Region', sales: 0, hasChildren: true });\r
    for (let c = 1; c <= 10; c++) {\r
      const city = ++id;\r
      rows.push({ id: city, parentId: region, name: \`City \${r}.\${c}\`, kind: 'City', sales: 0, hasChildren: true });\r
      for (let s = 1; s <= 99; s++) rows.push({ id: ++id, parentId: city, name: \`Store \${r}.\${c}.\${s}\`, kind: 'Store', sales: ((id * 7919) % 90_000) + 10_000, hasChildren: false });\r
    }\r
  }\r
  return rows;\r
}\r
\r
const columns: GridColumn<Place>[] = [\r
  { field: 'name', title: 'Name', width: 240, flex: 1 },\r
  { field: 'kind', title: 'Kind', width: 110 },\r
  { field: 'sales', title: 'Sales', type: 'number', width: 140, format: (v) => (v ? \`$\${Number(v).toLocaleString('en-US')}\` : '') },\r
];\r
\r
/** A source read on demand: the regions first, then the rows below a row the first time it opens. */\r
export default function ServerTree() {\r
  const s = reactive({ loads: 0 });\r
  const server = new SlowAdapter<Place, number>({ data: makePlaces(), key: 'id' }, 400);\r
  server.onLoading(() => s.loads++);\r
  const places = new data.DataSource<Place, number>({ adapter: server });\r
  let list: TreeList<Place> | null = null;\r
  return (\r
    <>\r
      <TreeList ref={(x: TreeList<Place>) => (list = x)} class="tl-server" style="block-size: 26rem" dataSource={places} columns={columns} label="Places" locale="en" />\r
      <Stack orientation="horizontal" wrap align="center">\r
        <Button text="Load again" variant="outline" onclick={() => list?.reloadRows()} />\r
        <output class="tl-server-loads">{() => \`\${s.loads} loads\`}</output>\r
      </Stack>\r
    </>\r
  );\r
}\r
`,y=`import type { GridColumn } from '@motifx-community/ui';\r
\r
/** A task of a project, by the work it is part of (\`parentId\`); the costs are on the tasks at the bottom. */\r
export interface Task {\r
  id: number;\r
  parentId: number | null;\r
  name: string;\r
  owner: string;\r
  hours: number | null;\r
  cost: number | null;\r
}\r
\r
export const BUDGET: Task[] = [\r
  { id: 1, parentId: null, name: 'Website relaunch', owner: '', hours: null, cost: null },\r
  { id: 2, parentId: 1, name: 'Design', owner: '', hours: null, cost: null },\r
  { id: 3, parentId: 2, name: 'Research', owner: 'Mira Hale', hours: 24, cost: 1800 },\r
  { id: 4, parentId: 2, name: 'Wireframes', owner: 'Mira Hale', hours: 40, cost: 3000 },\r
  { id: 5, parentId: 2, name: 'Visual design', owner: 'Tomas Reed', hours: 56, cost: 4480 },\r
  { id: 6, parentId: 1, name: 'Build', owner: '', hours: null, cost: null },\r
  { id: 7, parentId: 6, name: 'Pages', owner: 'Ada Kerr', hours: 80, cost: 6400 },\r
  { id: 8, parentId: 6, name: 'Search', owner: 'Ada Kerr', hours: 32, cost: 2560 },\r
  { id: 9, parentId: 6, name: 'Content import', owner: 'Leo Brandt', hours: 16, cost: 1120 },\r
  { id: 10, parentId: 1, name: 'Launch', owner: 'Tomas Reed', hours: 12, cost: 960 },\r
  { id: 11, parentId: null, name: 'Support desk', owner: '', hours: null, cost: null },\r
  { id: 12, parentId: 11, name: 'Training', owner: 'Leo Brandt', hours: 20, cost: 1400 },\r
  { id: 13, parentId: 11, name: 'Help articles', owner: '', hours: null, cost: null },\r
  { id: 14, parentId: 13, name: 'Writing', owner: 'Mira Hale', hours: 30, cost: 2250 },\r
  { id: 15, parentId: 13, name: 'Review', owner: 'Ada Kerr', hours: 6, cost: 480 },\r
];\r
\r
export const columns: GridColumn<Task>[] = [\r
  { field: 'name', title: 'Task', width: 190, flex: 1 },\r
  { field: 'owner', title: 'Owner', width: 130 },\r
  { field: 'hours', title: 'Hours', type: 'number', width: 80 },\r
  { field: 'cost', title: 'Cost', type: 'number', width: 110, format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } },\r
];\r
`,b=`/** A person on the staff: flat rows that name their manager. */\r
export interface Person {\r
  id: number;\r
  managerId: number | null;\r
  name: string;\r
  title: string;\r
  department: string;\r
  hired: Date;\r
}\r
\r
export const STAFF: Person[] = [\r
  { id: 1, managerId: null, name: 'Selin Aydın', title: 'Chief executive', department: 'Board', hired: new Date(2012, 2, 1) },\r
  { id: 2, managerId: 1, name: 'Mert Kaya', title: 'Head of sales', department: 'Sales', hired: new Date(2014, 5, 16) },\r
  { id: 3, managerId: 2, name: 'Deniz Şahin', title: 'Account manager', department: 'Sales', hired: new Date(2018, 0, 8) },\r
  { id: 4, managerId: 2, name: 'Ece Yıldız', title: 'Account manager', department: 'Sales', hired: new Date(2019, 8, 2) },\r
  { id: 5, managerId: 1, name: 'Can Demir', title: 'Head of engineering', department: 'Engineering', hired: new Date(2013, 10, 4) },\r
  { id: 6, managerId: 5, name: 'Zeynep Arslan', title: 'Web lead', department: 'Engineering', hired: new Date(2016, 3, 11) },\r
  { id: 7, managerId: 6, name: 'Burak Çelik', title: 'Developer', department: 'Engineering', hired: new Date(2020, 1, 24) },\r
  { id: 8, managerId: 6, name: 'Elif Koç', title: 'Developer', department: 'Engineering', hired: new Date(2021, 6, 5) },\r
  { id: 9, managerId: 5, name: 'Emre Öztürk', title: 'Mobile lead', department: 'Engineering', hired: new Date(2017, 9, 30) },\r
  { id: 10, managerId: 9, name: 'Ayşe Polat', title: 'Developer', department: 'Engineering', hired: new Date(2022, 4, 17) },\r
  { id: 11, managerId: 1, name: 'Kerem Aksoy', title: 'Head of finance', department: 'Finance', hired: new Date(2015, 7, 3) },\r
  { id: 12, managerId: 11, name: 'Naz Erdem', title: 'Accountant', department: 'Finance', hired: new Date(2019, 11, 9) },\r
];\r
`,x=[{id:1,managerId:null,name:`Selin Aydın`,title:`Chief executive`,department:`Board`,hired:new Date(2012,2,1)},{id:2,managerId:1,name:`Mert Kaya`,title:`Head of sales`,department:`Sales`,hired:new Date(2014,5,16)},{id:3,managerId:2,name:`Deniz Şahin`,title:`Account manager`,department:`Sales`,hired:new Date(2018,0,8)},{id:4,managerId:2,name:`Ece Yıldız`,title:`Account manager`,department:`Sales`,hired:new Date(2019,8,2)},{id:5,managerId:1,name:`Can Demir`,title:`Head of engineering`,department:`Engineering`,hired:new Date(2013,10,4)},{id:6,managerId:5,name:`Zeynep Arslan`,title:`Web lead`,department:`Engineering`,hired:new Date(2016,3,11)},{id:7,managerId:6,name:`Burak Çelik`,title:`Developer`,department:`Engineering`,hired:new Date(2020,1,24)},{id:8,managerId:6,name:`Elif Koç`,title:`Developer`,department:`Engineering`,hired:new Date(2021,6,5)},{id:9,managerId:5,name:`Emre Öztürk`,title:`Mobile lead`,department:`Engineering`,hired:new Date(2017,9,30)},{id:10,managerId:9,name:`Ayşe Polat`,title:`Developer`,department:`Engineering`,hired:new Date(2022,4,17)},{id:11,managerId:1,name:`Kerem Aksoy`,title:`Head of finance`,department:`Finance`,hired:new Date(2015,7,3)},{id:12,managerId:11,name:`Naz Erdem`,title:`Accountant`,department:`Finance`,hired:new Date(2019,11,9)}];export{_ as a,m as c,d,u as f,o as g,s as h,v as i,p as l,c as m,b as n,g as o,l as p,y as r,h as s,x as t,f as u};