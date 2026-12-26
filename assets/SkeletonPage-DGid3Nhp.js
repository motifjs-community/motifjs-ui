import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./Skeleton-Bs9SnEZk.js";import{t as d}from"./Stack-DFIlUcWi.js";import{t as f}from"./Avatar-DytjaEl9.js";import{t as p}from"./Card-auTgptat.js";var m=[`wave`,`pulse`,`none`];function h(){return r(d,{gap:`lg`,style:`inline-size: 24rem; max-inline-size: 100%`,runover:{},childs:[r({initializeComponent:e=>{e.bindings.list(()=>m??[],e=>r(d,{indexkey:()=>e,gap:`sm`,runover:{},childs:[r(`span`,{initializeComponent:t=>{let n=r(`text`,{initializeComponent:t=>{t.bindings.add(`textContent`,()=>{if(e!=null)return typeof e==`function`?e():()=>e})},__childExpr:()=>e});t.controls.add(n)}},1),r(u,{lines:2,animation:e,runover:{},childs:[]})]}))}})]})}function g(){let e=n({loading:!0});return r(d,{gap:`lg`,style:`inline-size: 22rem; max-inline-size: 100%`,runover:{},childs:[r(t,{text:()=>e.loading?`Finish loading`:`Load again`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.loading=!e.loading)}},childs:[]}),r(p,{runover:{},childs:[r(d,{orientation:`horizontal`,align:`center`,runover:{},childs:[r(u,{shape:`circle`,loading:()=>e.loading,runover:{},childs:[r(f,{name:`Grace Hopper`,runover:{},childs:[]})]}),r(u,{lines:2,loading:()=>e.loading,grow:!0,runover:{},childs:[r(`strong`,{initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.setText(`Grace Hopper`)}},1);e.controls.add(t)}},1),r(`div`,{initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.setText(`Wrote the first compiler.`)}},1);e.controls.add(t)}},1)]})]})]})]})}function _(){return r(d,{gap:`lg`,style:`inline-size: 24rem; max-inline-size: 100%`,runover:{},childs:[r(u,{lines:3,runover:{},childs:[]}),r(u,{shape:`rect`,height:96,runover:{},childs:[]}),r(d,{orientation:`horizontal`,align:`center`,runover:{},childs:[r(u,{shape:`circle`,runover:{},childs:[]}),r(u,{shape:`circle`,width:24,runover:{},childs:[]})]})]})}var v=l(Object.assign({"./examples/Animations.tsx":`import { Skeleton, Stack, type SkeletonAnimation } from '@motifx-community/ui';\r
\r
const ANIMATIONS: SkeletonAnimation[] = ['wave', 'pulse', 'none'];\r
\r
/** Each way it moves; reduced motion keeps them all still. */\r
export default function Animations() {\r
  return (\r
    <Stack gap="lg" style="inline-size: 24rem; max-inline-size: 100%">\r
      {ANIMATIONS.map((animation) => (\r
        <Stack key={animation} gap="sm">\r
          <span>{animation}</span>\r
          <Skeleton lines={2} animation={animation} />\r
        </Stack>\r
      ))}\r
    </Stack>\r
  );\r
}\r
`,"./examples/Loading.tsx":`import { reactive } from '@motifx/core';\r
import { Avatar, Button, Card, Skeleton, Stack } from '@motifx-community/ui';\r
\r
/** While \`loading\`, the shape of the card shows; then the card itself, in the same place. */\r
export default function Loading() {\r
  const s = reactive({ loading: true });\r
\r
  return (\r
    <Stack gap="lg" style="inline-size: 22rem; max-inline-size: 100%">\r
      <Button text={() => (s.loading ? 'Finish loading' : 'Load again')} variant="outline" onclick={() => (s.loading = !s.loading)} />\r
      <Card>\r
        <Stack orientation="horizontal" align="center">\r
          <Skeleton shape="circle" loading={() => s.loading}>\r
            <Avatar name="Grace Hopper" />\r
          </Skeleton>\r
          <Skeleton lines={2} loading={() => s.loading} grow>\r
            <strong>Grace Hopper</strong>\r
            <div>Wrote the first compiler.</div>\r
          </Skeleton>\r
        </Stack>\r
      </Card>\r
    </Stack>\r
  );\r
}\r
`,"./examples/Shapes.tsx":`import { Skeleton, Stack } from '@motifx-community/ui';\r
\r
/** Lines of text (the last of several is shorter), a block, and a circle. Lines and blocks take the width they are given. */\r
export default function Shapes() {\r
  return (\r
    <Stack gap="lg" style="inline-size: 24rem; max-inline-size: 100%">\r
      <Skeleton lines={3} />\r
      <Skeleton shape="rect" height={96} />\r
      <Stack orientation="horizontal" align="center">\r
        <Skeleton shape="circle" />\r
        <Skeleton shape="circle" width={24} />\r
      </Stack>\r
    </Stack>\r
  );\r
}\r
`})),y=[[`shape`,"`Bind<SkeletonShape>`","`'text'`","`text` for lines, `rect` for a block such as an image or field, or `circle` for an avatar."],[`lines`,"`Bind<number>`","`1`",`The number of text lines. The last of several lines is shorter.`],[`width`,"`Bind<string | number | null>`",`The available space`,`A CSS length, or a number in pixels. Also sets the size of a circle (the default comes from the design language).`],[`height`,"`Bind<string | number | null>`",`One line, or set by the design language`,`A CSS length, or a number in pixels.`],[`animation`,"`Bind<SkeletonAnimation>`",`Set by the design language`,"`wave`, `pulse` or `none`. Tactile, Lounge and Fluent use a wave, and Material and Lilac use a pulse."],[`loading`,"`Bind<boolean>`","`true`","Shows the skeleton while `true`, and then the JSX children."],[`label`,"`Bind<string>`",`The kit string “Loading…”`,`The text announced by screen readers while loading.`],[`visible`,`see Control`,``,`Properties shared by all controls.`]],b=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`content`,`read-only`,`The part that holds the loaded content, for adding to it programmatically.`]],x=[[`Loading`,"A `progressbar` with `aria-busy` and a name (“Loading…” in the kit language). The shapes are hidden from screen readers."],[`Loaded`,`The role and busy state are removed, and the content is read normally.`],[`Motion`,`With reduced motion, the wave and pulse stay still, because their duration follows the motion tokens.`]],S=[[`.mx-skeleton`,"The skeleton. `data-shape`, `data-animation`, `data-loading`."],[`.mx-skeleton__bone`,`A shape (a line, a block or a circle).`],[`.mx-skeleton__content`,`The content shown after loading.`]],C=[[`skeleton.bone`,"Unit: a shape in `text`, `rect` and `circle`. `color` is the color the wave and pulse blend in."],[`skeleton.line-height, skeleton.line-gap, skeleton.last-line`,`A line of text, the space between lines, and the width of the last line.`],[`skeleton.circle-size, skeleton.rect-height`,`The default size of a circle or block.`],[`skeleton.animation, skeleton.duration, skeleton.easing, skeleton.wave-mix, skeleton.pulse-dim`,`The default animation, its duration, easing and intensity.`]];function w(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:`A placeholder that matches the shape of content that is loading, so the page keeps its layout while data arrives. If you provide content, it replaces the placeholder in the same place when loading ends.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { Skeleton } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let l=r(i,{anchor:`shapes`,title:`Shapes`,runover:{},childs:[r(a,{files:v(`Shapes.tsx`),runover:{},childs:[r(_,{runover:{},childs:[]})]})]});e.controls.add(l);let u=r(i,{anchor:`loading`,title:`Showing content after loading`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"`loading` accepts a value or a function. When it becomes `false`, the JSX children appear instead.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{files:v(`Loading.tsx`),runover:{},childs:[r(g,{runover:{},childs:[]})]})]});e.controls.add(u);let d=r(i,{anchor:`animations`,title:`Animation`,runover:{},childs:[r(a,{files:v(`Animations.tsx`),runover:{},childs:[r(h,{runover:{},childs:[]})]})]});e.controls.add(d);let f=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:x,runover:{},childs:[]})]});e.controls.add(f);let p=r(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[r(c,{head:[`Hook`,`Description`],rows:S,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Token`,`Description`],rows:C,runover:{},childs:[]})]});e.controls.add(p);let m=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:y,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Properties`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Property`,`Access`,`Description`],rows:b,runover:{},childs:[]})]});e.controls.add(m)}}})}export{w as default};