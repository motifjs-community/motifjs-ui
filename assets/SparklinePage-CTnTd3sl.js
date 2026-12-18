import{er as e,tr as t}from"./next-id-DbvtDfrt.js";import{i as n,n as r,o as i,r as a,t as o}from"./docs-DbRScy4v.js";import{t as s}from"./sources-BXVvOiIY.js";import{t as c}from"./Sparkline-DGu1DlpX.js";import{t as l}from"./Stack-DWR3HM66.js";var u=[4,6,5,8,7,9,6,10,9,12,11,13],d=[1,-1,1,1,-1,1,-1,-1,1,1,1,-1];function f(){return e(l,{gap:`md`,runover:{},childs:[e(`span`,{initializeComponent:t=>{t.class.add(`sp-line`);let n=e(`text`,{initializeComponent:e=>{e.setText(`Line `)}},1);t.controls.add(n);let r=e(c,{data:u,label:`Line`,runover:{},childs:[]});t.controls.add(r)}},1),e(`span`,{initializeComponent:t=>{t.class.add(`sp-area`);let n=e(`text`,{initializeComponent:e=>{e.setText(`Area `)}},1);t.controls.add(n);let r=e(c,{type:`area`,data:u,label:`Area`,runover:{},childs:[]});t.controls.add(r)}},1),e(`span`,{initializeComponent:t=>{t.class.add(`sp-bar`);let n=e(`text`,{initializeComponent:e=>{e.setText(`Bars `)}},1);t.controls.add(n);let r=e(c,{type:`bar`,data:u,label:`Bars`,runover:{},childs:[]});t.controls.add(r)}},1),e(`span`,{initializeComponent:t=>{t.class.add(`sp-winloss`);let n=e(`text`,{initializeComponent:e=>{e.setText(`Wins and losses `)}},1);t.controls.add(n);let r=e(c,{type:`winloss`,data:d,label:`Results`,runover:{},childs:[]});t.controls.add(r)}},1)]})}var p=[12,14,13,17,21,19,16,15,18,22,20,17];function m(){return e(l,{gap:`md`,runover:{},childs:[e(`span`,{initializeComponent:t=>{t.class.add(`sp-marks`);let n=e(`text`,{initializeComponent:e=>{e.setText(`Temperature `)}},1);t.controls.add(n);let r=e(c,{data:p,highlight:[`min`,`max`,`last`],reference:`average`,format:{style:`unit`,unit:`celsius`},label:`Temperature`,height:32,runover:{},childs:[]});t.controls.add(r)}},1)]})}var h=[{name:`Visits`,now:`12,480`,week:[9.1,9.8,10.2,9.7,11.3,11.9,12.5]},{name:`Orders`,now:`1,184`,week:[1320,1290,1250,1270,1210,1190,1184]},{name:`Returns`,now:`38`,week:[41,39,44,37,40,36,38]}];function g(){return e(`table`,{initializeComponent:t=>{t.class.add(`sp-table`);let n=e(`tbody`,{initializeComponent:t=>{let n=e({initializeComponent:t=>{t.bindings.list(()=>h??[],t=>e(`tr`,{initializeComponent:n=>{let r=e(`th`,{initializeComponent:n=>{n.attr.add({scope:`row`});let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`name`)},__childExpr:()=>t.name});n.controls.add(r)}},1);n.controls.add(r);let i=e(`td`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`now`)},__childExpr:()=>t.now});n.controls.add(r)}},1);n.controls.add(i);let a=e(`td`,{initializeComponent:n=>{let r=e(c,{data:t.week,label:`${t.name} this week`,runover:{},childs:[]});n.controls.add(r)}},1);n.controls.add(a)}},1))}});t.controls.add(n)}},1);t.controls.add(n)}},1)}var _=s(Object.assign({"./examples/Kinds.tsx":`import { Sparkline, Stack } from '@motifx-community/ui';\r
\r
const VALUES = [4, 6, 5, 8, 7, 9, 6, 10, 9, 12, 11, 13];\r
const RESULTS = [1, -1, 1, 1, -1, 1, -1, -1, 1, 1, 1, -1];\r
\r
/** A line, an area, bars, and wins and losses. */\r
export default function Kinds() {\r
    return (\r
        <Stack gap="md">\r
            <span class="sp-line">Line <Sparkline data={VALUES} label="Line" /></span>\r
            <span class="sp-area">Area <Sparkline type="area" data={VALUES} label="Area" /></span>\r
            <span class="sp-bar">Bars <Sparkline type="bar" data={VALUES} label="Bars" /></span>\r
            <span class="sp-winloss">Wins and losses <Sparkline type="winloss" data={RESULTS} label="Results" /></span>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Marks.tsx":`import { Sparkline, Stack } from '@motifx-community/ui';\r
\r
const TEMPERATURE = [12, 14, 13, 17, 21, 19, 16, 15, 18, 22, 20, 17];\r
\r
/** The lowest and the highest value marked, and a line at the average. */\r
export default function Marks() {\r
    return (\r
        <Stack gap="md">\r
            <span class="sp-marks">\r
                Temperature <Sparkline data={TEMPERATURE} highlight={['min', 'max', 'last']} reference="average" format={{ style: 'unit', unit: 'celsius' }} label="Temperature" height={32} />\r
            </span>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Trends.tsx":`import { Sparkline } from '@motifx-community/ui';\r
\r
const ROWS = [\r
    { name: 'Visits', now: '12,480', week: [9.1, 9.8, 10.2, 9.7, 11.3, 11.9, 12.5] },\r
    { name: 'Orders', now: '1,184', week: [1320, 1290, 1250, 1270, 1210, 1190, 1184] },\r
    { name: 'Returns', now: '38', week: [41, 39, 44, 37, 40, 36, 38] }\r
];\r
\r
/** A trend beside each number, in a row of text. The last value is marked. */\r
export default function Trends() {\r
    return (\r
        <table class="sp-table">\r
            <tbody>\r
                {ROWS.map((row) => (\r
                    <tr>\r
                        <th scope="row">{row.name}</th>\r
                        <td>{row.now}</td>\r
                        <td>\r
                            <Sparkline data={row.week} label={\`\${row.name} this week\`} />\r
                        </td>\r
                    </tr>\r
                ))}\r
            </tbody>\r
        </table>\r
    );\r
}\r
`})),v=[[`data`,"`Bind<number[] | T[] | null>`","`null`","The values: numbers, or rows with `yField`. They are read and never changed."],[`yField`,"`Bind<string | (row) => unknown>`","`null`",`The field of a row that holds its value.`],[`type`,"`Bind<'line' | 'area' | 'bar' | 'winloss'>`","`'line'`",`How it draws.`],[`highlight`,"`Bind<('first' | 'last' | 'min' | 'max')[]>`","`['last']` for a line or an area",`The values marked with a dot.`],[`reference`,"`Bind<number | 'average' | null>`","`null`",`A line across at a value, or at the average.`],[`min, max`,"`Bind<number | null>`",`From the values`,`The ends of its scale.`],[`smooth`,"`Bind<boolean>`","`false`",`Curves the line, never past the values it joins.`],[`color`,"`Bind<string | null>`",`The first chart color`,`A color of your own.`],[`label`,"`Bind<string>`",`A kit string`,`What the values are, for the accessible name.`],[`format`,"`Bind<ChartFormat | null>`",`The language's numbers`,`How a value reads.`],[`tooltip`,"`Bind<boolean>`","`true`",`The value under the pointer shows above it.`],[`height`,"`Bind<number | null>`",`From the design language`,`The height in pixels.`]],y=[[`Name`,"It has the role `img`, and its name gives the number of values, the first and the last, the lowest and the highest."],[`Pointer`,`The value under the pointer is a reading aid only: the name already holds the values that matter.`],[`Wins and losses`,`Up and down differ in direction as well as in color.`]];function b(){return t({initializeComponent:t=>{{let s=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(a,{text:`A chart the size of a word, for a trend beside a number, in a sentence or in a row of a table. It draws a line, an area, bars, or wins and losses, and marks the values that matter.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(s);let c=e(n,{anchor:`import`,title:`Import`,runover:{},childs:[e(i,{code:`
import { Sparkline } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(c);let l=e(n,{anchor:`trends`,title:`Trends beside numbers`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(a,{text:"`data` takes numbers, or rows with `yField`. The last value is marked by default, and the accessible name sums the values up.",runover:{},childs:[]});t.controls.add(n)}},1),e(r,{files:_(`Trends.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(n,{anchor:`kinds`,title:`Kinds`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(a,{text:"`type` draws a line, an area, bars, or wins and losses, which show only whether each value went up or down.",runover:{},childs:[]});t.controls.add(n)}},1),e(r,{files:_(`Kinds.tsx`),runover:{},childs:[e(f,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(n,{anchor:`marks`,title:`Marked values and an average`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(a,{text:"`highlight` marks the first, last, lowest or highest value, and `reference` draws a line at a value or at the average. The value under the pointer shows above it.",runover:{},childs:[]});t.controls.add(n)}},1),e(r,{files:_(`Marks.tsx`),runover:{},childs:[e(m,{runover:{},childs:[]})]})]});t.controls.add(d);let p=e(n,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(a,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(o,{head:[`Prop`,`Type`,`Default`,`Description`],rows:v,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(a,{text:`Accessibility`,runover:{},childs:[]});t.controls.add(n)}},1),e(o,{head:[`Topic`,`Details`],rows:y,runover:{},childs:[]})]});t.controls.add(p)}}})}export{b as default};