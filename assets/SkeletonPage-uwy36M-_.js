import{er as e,n as t,rr as n,tr as r}from"./next-id-CYBuPU0a.js";import{t as i}from"./Avatar-mkjfLVG9.js";import{t as a}from"./Card-xV7srDDl.js";import{t as o}from"./Skeleton-BNF77lWy.js";import{t as s}from"./Stack-B4tMrwbN.js";import{i as c,n as l,o as u,r as d,t as f}from"./docs-DzjEcYzO.js";import{t as p}from"./sources-BXVvOiIY.js";var m=`import { Skeleton, Stack, type SkeletonAnimation } from '@motifx-community/ui';\r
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
`,h=`import { reactive } from '@motifx/core';\r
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
`,g=`import { Skeleton, Stack } from '@motifx-community/ui';\r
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
`,_=[`wave`,`pulse`,`none`];function v(){return e(s,{gap:`lg`,style:`inline-size: 24rem; max-inline-size: 100%`,runover:{},childs:[e({initializeComponent:t=>{t.bindings.list(()=>_??[],t=>e(s,{indexkey:()=>t,gap:`sm`,runover:{},childs:[e(`span`,{initializeComponent:n=>{let r=e(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,()=>{if(t!=null)return typeof t==`function`?t():()=>t})},__childExpr:()=>t});n.controls.add(r)}},1),e(o,{lines:2,animation:t,runover:{},childs:[]})]}))}})]})}function y(){let r=n({loading:!0});return e(s,{gap:`lg`,style:`inline-size: 22rem; max-inline-size: 100%`,runover:{},childs:[e(t,{text:()=>r.loading?`Finish loading`:`Load again`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>r.loading=!r.loading)}},childs:[]}),e(a,{runover:{},childs:[e(s,{orientation:`horizontal`,align:`center`,runover:{},childs:[e(o,{shape:`circle`,loading:()=>r.loading,runover:{},childs:[e(i,{name:`Grace Hopper`,runover:{},childs:[]})]}),e(o,{lines:2,loading:()=>r.loading,grow:!0,runover:{},childs:[e(`strong`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Grace Hopper`)}},1);t.controls.add(n)}},1),e(`div`,{initializeComponent:t=>{let n=e(`text`,{initializeComponent:e=>{e.setText(`Wrote the first compiler.`)}},1);t.controls.add(n)}},1)]})]})]})]})}function b(){return e(s,{gap:`lg`,style:`inline-size: 24rem; max-inline-size: 100%`,runover:{},childs:[e(o,{lines:3,runover:{},childs:[]}),e(o,{shape:`rect`,height:96,runover:{},childs:[]}),e(s,{orientation:`horizontal`,align:`center`,runover:{},childs:[e(o,{shape:`circle`,runover:{},childs:[]}),e(o,{shape:`circle`,width:24,runover:{},childs:[]})]})]})}var x=p(Object.assign({"./examples/Animations.tsx":m,"./examples/Loading.tsx":h,"./examples/Shapes.tsx":g})),S=[[`shape`,"`Bind<SkeletonShape>`","`'text'`","`text` for lines, `rect` for a block such as an image or field, or `circle` for an avatar."],[`lines`,"`Bind<number>`","`1`",`The number of text lines. The last of several lines is shorter.`],[`width`,"`Bind<string | number | null>`",`The available space`,`A CSS length, or a number in pixels. Also sets the size of a circle (the default comes from the design language).`],[`height`,"`Bind<string | number | null>`",`One line, or set by the design language`,`A CSS length, or a number in pixels.`],[`animation`,"`Bind<SkeletonAnimation>`",`Set by the design language`,"`wave`, `pulse` or `none`. Tactile, Lounge and Fluent use a wave, and Material and Lilac use a pulse."],[`loading`,"`Bind<boolean>`","`true`","Shows the skeleton while `true`, and then the JSX children."],[`label`,"`Bind<string>`",`The kit string “Loading…”`,`The text announced by screen readers while loading.`],[`visible`,`see Control`,``,`Properties shared by all controls.`]],C=[[`every prop above`,`read/write`,`Accepts a value or a function, the same as the prop.`],[`content`,`read-only`,`The part that holds the loaded content, for adding to it programmatically.`]],w=[[`Loading`,"A `progressbar` with `aria-busy` and a name (“Loading…” in the kit language). The shapes are hidden from screen readers."],[`Loaded`,`The role and busy state are removed, and the content is read normally.`],[`Motion`,`With reduced motion, the wave and pulse stay still, because their duration follows the motion tokens.`]],T=[[`.mx-skeleton`,"The skeleton. `data-shape`, `data-animation`, `data-loading`."],[`.mx-skeleton__bone`,`A shape (a line, a block or a circle).`],[`.mx-skeleton__content`,`The content shown after loading.`]],E=[[`skeleton.bone`,"Unit: a shape in `text`, `rect` and `circle`. `color` is the color the wave and pulse blend in."],[`skeleton.line-height, skeleton.line-gap, skeleton.last-line`,`A line of text, the space between lines, and the width of the last line.`],[`skeleton.circle-size, skeleton.rect-height`,`The default size of a circle or block.`],[`skeleton.animation, skeleton.duration, skeleton.easing, skeleton.wave-mix, skeleton.pulse-dim`,`The default animation, its duration, easing and intensity.`]];function D(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(d,{text:`A placeholder that matches the shape of content that is loading, so the page keeps its layout while data arrives. If you provide content, it replaces the placeholder in the same place when loading ends.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(c,{anchor:`import`,title:`Import`,runover:{},childs:[e(u,{code:`
import { Skeleton } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(c,{anchor:`shapes`,title:`Shapes`,runover:{},childs:[e(l,{files:x(`Shapes.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(c,{anchor:`loading`,title:`Showing content after loading`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(d,{text:"`loading` accepts a value or a function. When it becomes `false`, the JSX children appear instead.",runover:{},childs:[]});t.controls.add(n)}},1),e(l,{files:x(`Loading.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(a);let o=e(c,{anchor:`animations`,title:`Animation`,runover:{},childs:[e(l,{files:x(`Animations.tsx`),runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(o);let s=e(c,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[e(f,{head:[`Topic`,`Details`],rows:w,runover:{},childs:[]})]});t.controls.add(s);let p=e(c,{anchor:`styling`,title:`Styling`,runover:{},childs:[e(f,{head:[`Hook`,`Description`],rows:T,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Component tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Token`,`Description`],rows:E,runover:{},childs:[]})]});t.controls.add(p);let m=e(c,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Prop`,`Type`,`Default`,`Description`],rows:S,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(d,{text:`Properties`,runover:{},childs:[]});t.controls.add(n)}},1),e(f,{head:[`Property`,`Access`,`Description`],rows:C,runover:{},childs:[]})]});t.controls.add(m)}}})}export{D as default};