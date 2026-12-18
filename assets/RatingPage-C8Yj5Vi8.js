import{er as e,rr as t,tr as n}from"./next-id-DbvtDfrt.js";import{i as r,n as i,o as a,r as o,t as s}from"./docs-DbRScy4v.js";import{t as c}from"./sources-BXVvOiIY.js";import{t as l}from"./Rating-D_lOzBUx.js";import{t as u}from"./Stack-DWR3HM66.js";function d(){let n=t({stars:3}),r=new l({label:`Made in code`,max:10,value:7});return e(u,{gap:`lg`,runover:{},childs:[e(l,{label:`Your rating`,helpText:()=>n.stars?`You gave ${n.stars}`:`Not rated yet`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.stars,e=>{let t=n;t!=null&&typeof t.stars!=`function`&&(t.stars=e)})}},childs:[]}),e(`span`,{onConfig:e=>e.controls.add(r)})]})}var f=e=>`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${e}</svg>`)}`,p=`M8 13.5S2 10 2 5.75A2.75 2.75 0 0 1 8 4.5a2.75 2.75 0 0 1 6 1.25C14 10 8 13.5 8 13.5z`,m=f(`<path d="${p}" fill="none" stroke="black" stroke-width="1.5" stroke-linejoin="round"/>`),h=f(`<path d="${p}" fill="black"/>`);function g(){return e(l,{label:`How much do you like it?`,emptyIcon:m,filledIcon:h,value:3,runover:{},childs:[]})}var _=[`sm`,`md`,`lg`],v=[`accent`,`neutral`];function y(){return e(u,{gap:`lg`,runover:{},childs:[e(l,{label:`By halves`,step:.5,value:3.5,runover:{},childs:[]}),e({initializeComponent:t=>{t.bindings.list(()=>_??[],t=>e(l,{indexkey:()=>t,label:`Size ${t}`,size:t,value:4,runover:{},childs:[]}))}}),e({initializeComponent:t=>{t.bindings.list(()=>v??[],t=>e(l,{indexkey:()=>t,label:`Tone ${t}`,tone:t,value:2,runover:{},childs:[]}))}}),e(l,{label:`Shown only`,readOnly:!0,step:.5,value:4.5,runover:{},childs:[]}),e(l,{label:`Disabled`,disabled:!0,value:3,runover:{},childs:[]})]})}var b=c(Object.assign({"./examples/Icons.tsx":`import { Rating } from '@motifx-community/ui';\r
\r
// A custom heart as image addresses: an outline and a filled version, drawn in the star colors.\r
const svg = (body: string) => \`data:image/svg+xml,\${encodeURIComponent(\`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">\${body}</svg>\`)}\`;\r
const HEART = 'M8 13.5S2 10 2 5.75A2.75 2.75 0 0 1 8 4.5a2.75 2.75 0 0 1 6 1.25C14 10 8 13.5 8 13.5z';\r
const EMPTY = svg(\`<path d="\${HEART}" fill="none" stroke="black" stroke-width="1.5" stroke-linejoin="round"/>\`);\r
const FILLED = svg(\`<path d="\${HEART}" fill="black"/>\`);\r
\r
/** Custom icons: a name from the kit's set, or an image address. */\r
export default function Icons() {\r
  return <Rating label="How much do you like it?" emptyIcon={EMPTY} filledIcon={FILLED} value={3} />;\r
}\r
`,"./examples/Looks.tsx":`import { Rating, Stack, type ControlSize, type RatingTone } from '@motifx-community/ui';\r
\r
const SIZES: ControlSize[] = ['sm', 'md', 'lg'];\r
const TONES: RatingTone[] = ['accent', 'neutral'];\r
\r
/** Halves, each size and tone, and a score only shown (\`readOnly\`). */\r
export default function Looks() {\r
  return (\r
    <Stack gap="lg">\r
      <Rating label="By halves" step={0.5} value={3.5} />\r
      {SIZES.map((size) => (\r
        <Rating key={size} label={\`Size \${size}\`} size={size} value={4} />\r
      ))}\r
      {TONES.map((tone) => (\r
        <Rating key={tone} label={\`Tone \${tone}\`} tone={tone} value={2} />\r
      ))}\r
      <Rating label="Shown only" readOnly step={0.5} value={4.5} />\r
      <Rating label="Disabled" disabled value={3} />\r
    </Stack>\r
  );\r
}\r
`,"./examples/Programmatic.tsx":`import { reactive } from '@motifx/core';\r
import { Rating, Stack } from '@motifx-community/ui';\r
\r
/** A rating bound with \`x-model\`, with a label and help text like any field, and one created with \`new\` programmatically. */\r
export default function Programmatic() {\r
  const s = reactive({ stars: 3 as number | null });\r
  const coded = new Rating({ label: 'Made in code', max: 10, value: 7 });\r
\r
  return (\r
    <Stack gap="lg">\r
      <Rating label="Your rating" x-model={() => s.stars} helpText={() => (s.stars ? \`You gave \${s.stars}\` : 'Not rated yet')} />\r
      <span onConfig={(c) => c.controls.add(coded)} />\r
    </Stack>\r
  );\r
}\r
`})),x=[[`value`,"`Bind<number | null>`","`null`","The score, rounded to `step`. `null` means no score. `x-model` provides two-way binding."],[`max`,"`Bind<number>`","`5`",`The number of stars.`],[`step`,"`Bind<1 | 0.5>`","`1`","`0.5` allows half stars, using the first half of a star or the arrow keys."],[`allowClear`,"`Bind<boolean>`","`true`",`Clicking the selected value, or pressing Delete or Backspace, clears the score.`],[`preview`,"`Bind<boolean>`","`true`",`On hover, the stars preview the score a click would set.`],[`tone`,"`Bind<RatingTone>`",`Set by the design language`,"`accent` or `neutral`. For custom gold stars, set the color in `rating.fill.accent.bg`."],[`emptyIcon, filledIcon`,"`Bind<string | null>`",`Set by the design language`,`The shape of an empty and a filled star: a name from the kit's icon set, or an image address (drawn in the star colors).`],[`label, helpText, readOnly, required, rules, size…`,`see Field`,``,`All standard field props, because a rating is a field.`]],S=[[`Arrow keys`,"Increases or decreases the score by one step (by half with `step={0.5}`)."],[`Home, End`,"Sets no stars (the minimum, without `allowClear`), or all stars."],[`1 … 9`,`Sets that number of stars.`],[`Delete, Backspace`,"Clears the score (with `allowClear`)."]],C=[[`Role`,"A `slider` from 0 to `max`, named by its label. The value is announced as “3 of 5” or “Not rated” in the kit language."],[`Read-only`,"`aria-readonly`. The stars only display the score."]],w=[[`.mx-rating`,"The field. `data-tone`, `data-size`, `data-readonly`, `data-disabled`."],[`.mx-rating__stars`,`The row of stars, which is the slider and receives focus.`],[`.mx-rating__item, .mx-rating__star, .mx-rating__fill`,"One star, its empty shape and its filled part (`--_fill`: the filled share)."]],T=[[`rating.stars, rating.item, rating.star, rating.fill`,`Units: the row (focus, disabled), a star growing on hover, the empty shape, and the filled part in each tone.`],[`rating.size.*, rating.gap.*`,`A star and the space between stars, per size.`],[`rating.tone`,`The default tone.`],[`rating.field.*`,`Place: the field below a rating, without a box.`]];function E(){return n({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(o,{text:"A row of stars for entering or displaying a score, in whole or half steps. Rating is a field, so the label, help text, rules and `x-model` work the same way as on any other field.",runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let c=e(r,{anchor:`import`,title:`Import`,runover:{},childs:[e(a,{code:`
import { Rating } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(c);let l=e(r,{anchor:`ways`,title:`Declarative and programmatic`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(o,{text:"Every prop accepts a value or a function, and `x-model` provides two-way binding for the score. On hover, the stars preview the score a click would set.",runover:{},childs:[]});t.controls.add(n)}},1),e(i,{files:b(`Programmatic.tsx`),runover:{},childs:[e(d,{runover:{},childs:[]})]})]});t.controls.add(l);let u=e(r,{anchor:`looks`,title:`Half stars, sizes and tones`,runover:{},childs:[e(i,{files:b(`Looks.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(u);let f=e(r,{anchor:`icons`,title:`Custom icons`,runover:{},childs:[e(i,{files:b(`Icons.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(r,{anchor:`keyboard`,title:`Keyboard`,runover:{},childs:[e(s,{head:[`Key`,`Description`],rows:S,runover:{},childs:[]})]});t.controls.add(p);let m=e(r,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(s,{head:[`Topic`,`Details`],rows:C,runover:{},childs:[]})]});t.controls.add(m);let h=e(r,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(s,{head:[`Hook`,`Description`],rows:w,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(o,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(s,{head:[`Token`,`Description`],rows:T,runover:{},childs:[]})]});t.controls.add(h);let _=e(r,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(o,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(s,{head:[`Prop`,`Type`,`Default`,`Description`],rows:x,runover:{},childs:[]})]});t.controls.add(_)}}})}export{E as default};