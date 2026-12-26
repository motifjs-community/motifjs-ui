import{ir as e,rr as t}from"./next-id-sH4ItmBr.js";import{i as n,n as r,o as i,r as a,t as o}from"./docs-CYW29hXN.js";import{t as s}from"./sources-BXVvOiIY.js";import{t as c}from"./Sparkline-DPJ_P7vV.js";import{t as l}from"./Stack-DFIlUcWi.js";var u=[4,6,5,8,7,9,6,10,9,12,11,13],d=[1,-1,1,1,-1,1,-1,-1,1,1,1,-1];function f(){return t(l,{gap:`md`,runover:{},childs:[t(`span`,{initializeComponent:e=>{e.class.add(`sp-line`);let n=t(`text`,{initializeComponent:e=>{e.setText(`Line `)}},1);e.controls.add(n);let r=t(c,{data:u,label:`Line`,runover:{},childs:[]});e.controls.add(r)}},1),t(`span`,{initializeComponent:e=>{e.class.add(`sp-area`);let n=t(`text`,{initializeComponent:e=>{e.setText(`Area `)}},1);e.controls.add(n);let r=t(c,{type:`area`,data:u,label:`Area`,runover:{},childs:[]});e.controls.add(r)}},1),t(`span`,{initializeComponent:e=>{e.class.add(`sp-bar`);let n=t(`text`,{initializeComponent:e=>{e.setText(`Bars `)}},1);e.controls.add(n);let r=t(c,{type:`bar`,data:u,label:`Bars`,runover:{},childs:[]});e.controls.add(r)}},1),t(`span`,{initializeComponent:e=>{e.class.add(`sp-winloss`);let n=t(`text`,{initializeComponent:e=>{e.setText(`Wins and losses `)}},1);e.controls.add(n);let r=t(c,{type:`winloss`,data:d,label:`Results`,runover:{},childs:[]});e.controls.add(r)}},1)]})}var p=[12,14,13,17,21,19,16,15,18,22,20,17];function m(){return t(l,{gap:`md`,runover:{},childs:[t(`span`,{initializeComponent:e=>{e.class.add(`sp-marks`);let n=t(`text`,{initializeComponent:e=>{e.setText(`Temperature `)}},1);e.controls.add(n);let r=t(c,{data:p,highlight:[`min`,`max`,`last`],reference:`average`,format:{style:`unit`,unit:`celsius`},label:`Temperature`,height:32,runover:{},childs:[]});e.controls.add(r)}},1)]})}var h=[{name:`Visits`,now:`12,480`,week:[9.1,9.8,10.2,9.7,11.3,11.9,12.5]},{name:`Orders`,now:`1,184`,week:[1320,1290,1250,1270,1210,1190,1184]},{name:`Returns`,now:`38`,week:[41,39,44,37,40,36,38]}];function g(){return t(`table`,{initializeComponent:e=>{e.class.add(`sp-table`);let n=t(`tbody`,{initializeComponent:e=>{let n=t({initializeComponent:e=>{e.bindings.list(()=>h??[],e=>t(`tr`,{initializeComponent:n=>{let r=t(`th`,{initializeComponent:n=>{n.attr.add({scope:`row`});let r=t(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,e,`name`)},__childExpr:()=>e.name});n.controls.add(r)}},1);n.controls.add(r);let i=t(`td`,{initializeComponent:n=>{let r=t(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,e,`now`)},__childExpr:()=>e.now});n.controls.add(r)}},1);n.controls.add(i);let a=t(`td`,{initializeComponent:n=>{let r=t(c,{data:e.week,label:`${e.name} this week`,runover:{},childs:[]});n.controls.add(r)}},1);n.controls.add(a)}},1))}});e.controls.add(n)}},1);e.controls.add(n)}},1)}var _=s(Object.assign({"./examples/Kinds.tsx":`import { Sparkline, Stack } from '@motifx-community/ui';\r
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
`})),v=[[`data`,"`Bind<number[] | T[] | null>`","`null`","The values: numbers, or rows with `yField`. They are read and never changed."],[`yField`,"`Bind<string | (row) => unknown>`","`null`",`The field of a row that holds its value.`],[`type`,"`Bind<'line' | 'area' | 'bar' | 'winloss'>`","`'line'`",`How it draws.`],[`highlight`,"`Bind<('first' | 'last' | 'min' | 'max')[]>`","`['last']` for a line or an area",`The values marked with a dot.`],[`reference`,"`Bind<number | 'average' | null>`","`null`",`A line across at a value, or at the average.`],[`min, max`,"`Bind<number | null>`",`From the values`,`The ends of its scale.`],[`smooth`,"`Bind<boolean>`","`false`",`Curves the line, never past the values it joins.`],[`color`,"`Bind<string | null>`",`The first chart color`,`A color of your own.`],[`label`,"`Bind<string>`",`A kit string`,`What the values are, for the accessible name.`],[`format`,"`Bind<ChartFormat | null>`",`The language's numbers`,`How a value reads.`],[`tooltip`,"`Bind<boolean>`","`true`",`The value under the pointer shows above it.`],[`height`,"`Bind<number | null>`",`From the design language`,`The height in pixels.`]],y=[[`Name`,"It has the role `img`, and its name gives the number of values, the first and the last, the lowest and the highest."],[`Pointer`,`The value under the pointer is a reading aid only: the name already holds the values that matter.`],[`Wins and losses`,`Up and down differ in direction as well as in color.`]];function b(){return e({initializeComponent:e=>{{let s=t(`p`,{initializeComponent:e=>{e.class.add(`lead`);let n=t(a,{text:`A chart the size of a word, for a trend beside a number, in a sentence or in a row of a table. It draws a line, an area, bars, or wins and losses, and marks the values that matter.`,runover:{},childs:[]});e.controls.add(n)}},1);e.controls.add(s);let c=t(n,{anchor:`import`,title:`Import`,runover:{},childs:[t(i,{code:`
import { Sparkline } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(c);let l=t(n,{anchor:`trends`,title:`Trends beside numbers`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(a,{text:"`data` takes numbers, or rows with `yField`. The last value is marked by default, and the accessible name sums the values up.",runover:{},childs:[]});e.controls.add(n)}},1),t(r,{files:_(`Trends.tsx`),runover:{},childs:[t(g,{runover:{},childs:[]})]})]});e.controls.add(l);let u=t(n,{anchor:`kinds`,title:`Kinds`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(a,{text:"`type` draws a line, an area, bars, or wins and losses, which show only whether each value went up or down.",runover:{},childs:[]});e.controls.add(n)}},1),t(r,{files:_(`Kinds.tsx`),runover:{},childs:[t(f,{runover:{},childs:[]})]})]});e.controls.add(u);let d=t(n,{anchor:`marks`,title:`Marked values and an average`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(a,{text:"`highlight` marks the first, last, lowest or highest value, and `reference` draws a line at a value or at the average. The value under the pointer shows above it.",runover:{},childs:[]});e.controls.add(n)}},1),t(r,{files:_(`Marks.tsx`),runover:{},childs:[t(m,{runover:{},childs:[]})]})]});e.controls.add(d);let p=t(n,{anchor:`api`,title:`API reference`,runover:{},childs:[t(`h3`,{initializeComponent:e=>{let n=t(a,{text:`Props`,runover:{},childs:[]});e.controls.add(n)}},1),t(o,{head:[`Prop`,`Type`,`Default`,`Description`],rows:v,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(a,{text:`Accessibility`,runover:{},childs:[]});e.controls.add(n)}},1),t(o,{head:[`Topic`,`Details`],rows:y,runover:{},childs:[]})]});e.controls.add(p)}}})}export{b as default};