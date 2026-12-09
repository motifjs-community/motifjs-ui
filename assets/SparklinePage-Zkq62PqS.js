import{er as e,tr as t}from"./next-id-CYBuPU0a.js";import{t as n}from"./Sparkline-KAxbTOox.js";import{t as r}from"./Stack-B4tMrwbN.js";import{i,n as a,o,r as s,t as c}from"./docs-DzjEcYzO.js";import{t as l}from"./sources-BXVvOiIY.js";var u=`import { Sparkline, Stack } from '@motifx-community/ui';\r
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
`,d=`import { Sparkline, Stack } from '@motifx-community/ui';\r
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
`,f=`import { Sparkline } from '@motifx-community/ui';\r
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
`,p=[4,6,5,8,7,9,6,10,9,12,11,13],m=[1,-1,1,1,-1,1,-1,-1,1,1,1,-1];function h(){return e(r,{gap:`md`,runover:{},childs:[e(`span`,{initializeComponent:t=>{t.class.add(`sp-line`);let r=e(`text`,{initializeComponent:e=>{e.setText(`Line `)}},1);t.controls.add(r);let i=e(n,{data:p,label:`Line`,runover:{},childs:[]});t.controls.add(i)}},1),e(`span`,{initializeComponent:t=>{t.class.add(`sp-area`);let r=e(`text`,{initializeComponent:e=>{e.setText(`Area `)}},1);t.controls.add(r);let i=e(n,{type:`area`,data:p,label:`Area`,runover:{},childs:[]});t.controls.add(i)}},1),e(`span`,{initializeComponent:t=>{t.class.add(`sp-bar`);let r=e(`text`,{initializeComponent:e=>{e.setText(`Bars `)}},1);t.controls.add(r);let i=e(n,{type:`bar`,data:p,label:`Bars`,runover:{},childs:[]});t.controls.add(i)}},1),e(`span`,{initializeComponent:t=>{t.class.add(`sp-winloss`);let r=e(`text`,{initializeComponent:e=>{e.setText(`Wins and losses `)}},1);t.controls.add(r);let i=e(n,{type:`winloss`,data:m,label:`Results`,runover:{},childs:[]});t.controls.add(i)}},1)]})}var g=[12,14,13,17,21,19,16,15,18,22,20,17];function _(){return e(r,{gap:`md`,runover:{},childs:[e(`span`,{initializeComponent:t=>{t.class.add(`sp-marks`);let r=e(`text`,{initializeComponent:e=>{e.setText(`Temperature `)}},1);t.controls.add(r);let i=e(n,{data:g,highlight:[`min`,`max`,`last`],reference:`average`,format:{style:`unit`,unit:`celsius`},label:`Temperature`,height:32,runover:{},childs:[]});t.controls.add(i)}},1)]})}var v=[{name:`Visits`,now:`12,480`,week:[9.1,9.8,10.2,9.7,11.3,11.9,12.5]},{name:`Orders`,now:`1,184`,week:[1320,1290,1250,1270,1210,1190,1184]},{name:`Returns`,now:`38`,week:[41,39,44,37,40,36,38]}];function y(){return e(`table`,{initializeComponent:t=>{t.class.add(`sp-table`);let r=e(`tbody`,{initializeComponent:t=>{let r=e({initializeComponent:t=>{t.bindings.list(()=>v??[],t=>e(`tr`,{initializeComponent:r=>{let i=e(`th`,{initializeComponent:n=>{n.attr.add({scope:`row`});let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`name`)},__childExpr:()=>t.name});n.controls.add(r)}},1);r.controls.add(i);let a=e(`td`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,t,`now`)},__childExpr:()=>t.now});n.controls.add(r)}},1);r.controls.add(a);let o=e(`td`,{initializeComponent:r=>{let i=e(n,{data:t.week,label:`${t.name} this week`,runover:{},childs:[]});r.controls.add(i)}},1);r.controls.add(o)}},1))}});t.controls.add(r)}},1);t.controls.add(r)}},1)}var b=l(Object.assign({"./examples/Kinds.tsx":u,"./examples/Marks.tsx":d,"./examples/Trends.tsx":f})),x=[[`data`,"`Bind<number[] | T[] | null>`","`null`","The values: numbers, or rows with `yField`. They are read and never changed."],[`yField`,"`Bind<string | (row) => unknown>`","`null`",`The field of a row that holds its value.`],[`type`,"`Bind<'line' | 'area' | 'bar' | 'winloss'>`","`'line'`",`How it draws.`],[`highlight`,"`Bind<('first' | 'last' | 'min' | 'max')[]>`","`['last']` for a line or an area",`The values marked with a dot.`],[`reference`,"`Bind<number | 'average' | null>`","`null`",`A line across at a value, or at the average.`],[`min, max`,"`Bind<number | null>`",`From the values`,`The ends of its scale.`],[`smooth`,"`Bind<boolean>`","`false`",`Curves the line, never past the values it joins.`],[`color`,"`Bind<string | null>`",`The first chart color`,`A color of your own.`],[`label`,"`Bind<string>`",`A kit string`,`What the values are, for the accessible name.`],[`format`,"`Bind<ChartFormat | null>`",`The language's numbers`,`How a value reads.`],[`tooltip`,"`Bind<boolean>`","`true`",`The value under the pointer shows above it.`],[`height`,"`Bind<number | null>`",`From the design language`,`The height in pixels.`]],S=[[`Name`,"It has the role `img`, and its name gives the number of values, the first and the last, the lowest and the highest."],[`Pointer`,`The value under the pointer is a reading aid only: the name already holds the values that matter.`],[`Wins and losses`,`Up and down differ in direction as well as in color.`]];function C(){return t({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(s,{text:`A chart the size of a word, for a trend beside a number, in a sentence or in a row of a table. It draws a line, an area, bars, or wins and losses, and marks the values that matter.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(i,{anchor:`import`,title:`Import`,runover:{},childs:[e(o,{code:`
import { Sparkline } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let l=e(i,{anchor:`trends`,title:`Trends beside numbers`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`data` takes numbers, or rows with `yField`. The last value is marked by default, and the accessible name sums the values up.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:b(`Trends.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(i,{anchor:`kinds`,title:`Kinds`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`type` draws a line, an area, bars, or wins and losses, which show only whether each value went up or down.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:b(`Kinds.tsx`),runover:{},childs:[e(h,{runover:{},childs:[]})]})]});t.controls.add(u);let d=e(i,{anchor:`marks`,title:`Marked values and an average`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(s,{text:"`highlight` marks the first, last, lowest or highest value, and `reference` draws a line at a value or at the average. The value under the pointer shows above it.",runover:{},childs:[]});t.controls.add(n)}},1),e(a,{files:b(`Marks.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(i,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:x,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(s,{text:`Accessibility`,runover:{},childs:[]});t.controls.add(n)}},1),e(c,{head:[`Topic`,`Details`],rows:S,runover:{},childs:[]})]});t.controls.add(f)}}})}export{C as default};