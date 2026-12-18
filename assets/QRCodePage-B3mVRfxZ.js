import{Kn as e,er as t,n,nr as r,rr as i,tr as a}from"./next-id-DbvtDfrt.js";import{i as o,n as s,o as c,r as l,t as u}from"./docs-DbRScy4v.js";import{t as d}from"./sources-BXVvOiIY.js";import{t as f}from"./QRCode-jX9nGm9b.js";import{t as p}from"./Stack-DWR3HM66.js";import{t as m}from"./TextBox-rpjNbQEf.js";import{t as h}from"./ButtonGroup-DPy2UvG_.js";function g(){let e=i({text:`https://ui.motifjs.com`});return t(p,{gap:`md`,runover:{},childs:[t(m,{label:`Text`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.text,t=>{let n=e;n!=null&&typeof n.text!=`function`&&(n.text=t)})}},childs:[]}),t(f,{class:`qr-basic`,value:()=>e.text,runover:{},childs:[]})]})}function _(){let e=i({image:``}),a;return t(p,{gap:`md`,runover:{},childs:[t(f,{ref:e=>a=e,class:`qr-export`,value:`Printed with the order`,runover:{},childs:[]}),t(n,{text:`Create the image`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.image=a.toDataURL(`image/png`,{size:256}))}},childs:[]}),t({initializeComponent:n=>{n.bindings.when(()=>{try{if(e&&e.image!==null&&e.image!==void 0)return e.image}catch(e){return r(e),null}},n=>t(`img`,{initializeComponent:t=>{t.attr.add({alt:`The code as an image`,src:()=>e.image}),t.class.add(`qr-image`)}},1))}})]})}function v(){let e=i({level:`M`});return t(p,{gap:`md`,runover:{},childs:[t(h,{label:`Error correction`,items:[{value:`L`,text:`L`},{value:`M`,text:`M`},{value:`Q`,text:`Q`},{value:`H`,text:`H`}],runover:{initializeComponent:t=>{t.bindings.model(()=>e.level,t=>{let n=e;n!=null&&typeof n.level!=`function`&&(n.level=t)})}},childs:[]}),t(f,{class:`qr-level`,value:`https://ui.motifjs.com/qrcode`,level:()=>e.level,size:200,runover:{},childs:[]})]})}function y(){return t(f,{class:`qr-logo`,value:`https://ui.motifjs.com/qrcode`,level:`H`,logo:`/favicon.svg`,size:220,runover:{},childs:[]})}var b=class extends e{constructor(){super(`div`);let e=new f({value:`First`,size:140}),t=new n({text:`Change the text`,variant:`outline`,onclick:()=>e.value=`Second`}),r=new p({gap:`md`});r.controls.add(e,t),this.controls.add(r)}};b.elementTag=`div`;var x=d(Object.assign({"./examples/Basic.tsx":`import { reactive } from '@motifx/core';\r
import { QRCode, Stack, TextBox } from '@motifx-community/ui';\r
\r
/** A code that follows a text. The smallest version that holds the text is chosen. */\r
export default function Basic() {\r
    const s = reactive({ text: 'https://ui.motifjs.com' });\r
    return (\r
        <Stack gap="md">\r
            <TextBox label="Text" x-model={() => s.text} />\r
            <QRCode class="qr-basic" value={() => s.text} />\r
        </Stack>\r
    );\r
}\r
`,"./examples/Export.tsx":`import { reactive } from '@motifx/core';\r
import { Button, QRCode, Stack } from '@motifx-community/ui';\r
\r
/** An image of the code, to download or print. */\r
export default function Export() {\r
    const s = reactive({ image: '' });\r
    let code!: QRCode;\r
    return (\r
        <Stack gap="md">\r
            <QRCode ref={(x: QRCode) => (code = x)} class="qr-export" value="Printed with the order" />\r
            <Button text="Create the image" variant="outline" onclick={() => (s.image = code.toDataURL('image/png', { size: 256 }))} />\r
            {s.image && <img class="qr-image" alt="The code as an image" src={() => s.image} />}\r
        </Stack>\r
    );\r
}\r
`,"./examples/Levels.tsx":`import { reactive } from '@motifx/core';\r
import { ButtonGroup, QRCode, Stack, type QrLevel } from '@motifx-community/ui';\r
\r
/** A higher level survives more damage, and needs a larger code. */\r
export default function Levels() {\r
    const s = reactive({ level: 'M' as QrLevel });\r
    return (\r
        <Stack gap="md">\r
            <ButtonGroup\r
                label="Error correction"\r
                x-model={() => s.level}\r
                items={[\r
                    { value: 'L', text: 'L' },\r
                    { value: 'M', text: 'M' },\r
                    { value: 'Q', text: 'Q' },\r
                    { value: 'H', text: 'H' }\r
                ]}\r
            />\r
            <QRCode class="qr-level" value="https://ui.motifjs.com/qrcode" level={() => s.level} size={200} />\r
        </Stack>\r
    );\r
}\r
`,"./examples/Logo.tsx":`import { QRCode } from '@motifx-community/ui';\r
\r
/** A logo in the middle, which takes the place of some modules. Level H restores what it covers. */\r
export default function Logo() {\r
    return <QRCode class="qr-logo" value="https://ui.motifjs.com/qrcode" level="H" logo="/favicon.svg" size={220} />;\r
}\r
`,"./examples/Programmatic.tsx":`import { Component } from '@motifx/core';\r
import { Button, QRCode, Stack } from '@motifx-community/ui';\r
\r
/** A code created programmatically. Each prop is also a property that can be set later. */\r
export default class Programmatic extends Component<HTMLDivElement> {\r
    constructor() {\r
        super('div');\r
        const code = new QRCode({ value: 'First', size: 140 });\r
        const next = new Button({ text: 'Change the text', variant: 'outline', onclick: () => (code.value = 'Second') });\r
        const stack = new Stack({ gap: 'md' });\r
        stack.controls.add(code, next);\r
        this.controls.add(stack);\r
    }\r
}\r
`})),S=[[`value`,"`Bind<string>`","`''`",`The text of the code. It may hold any characters.`],[`level`,"`Bind<'L' | 'M' | 'Q' | 'H'>`","`'M'`",`How much of the code can be damaged: about 7, 15, 25 or 30 percent.`],[`size`,"`Bind<number | null>`",`From the design language`,`The width and height in pixels.`],[`margin`,"`Bind<number>`","`4`","The quiet zone around the code, in modules. Readers need at least `4`."],[`logo`,"`Bind<string | null>`","`null`","The address of an image in the middle of the code. Use level `H` with it."],[`logoSize`,"`Bind<number>`","`0.2`","The share of the code the logo covers, at most `0.3`."],[`label`,"`Bind<string>`",`The kit string “QR code: …”`,`The accessible name.`]],C=[[`isInvalid`,"`boolean`",`Indicates that the value could not be drawn.`],[`modules`,"`number`",`The number of modules along a side of the code, without its margin.`],[`toSVG(options?)`,"`string`",`The code as an SVG document. The logo is not part of it.`],[`toDataURL(type?, options?)`,"`string`",`The code as a data URL, a PNG by default. The logo is not part of it.`]],w=[[`size`,"`number`","`512`",`The width and height in pixels, rounded to whole modules.`],[`color`,"`string`","`'#000000'`",`The color of the modules.`],[`background`,"`string`","`'#ffffff'`",`The background.`]],T=[[`onEncodeFailed`,"`{ value, source }`",`Occurs when the text does not fit in a code, which then draws nothing.`]],E=[[`Name`,"The code has the role `img`, and its name holds the text, so a screen reader can read it."],[`Colors`,`A code stays dark on a light sheet in every theme, as readers expect.`],[`Size`,`For printing, keep a module at least 0.4 mm wide, and leave the quiet zone in place.`]],D=[[`.mx-qr-code`,"The sheet. `data-invalid` says the value could not be drawn."],[`.mx-qr-code__svg, .mx-qr-code__logo`,`The code and the logo.`]],O=[[`qr-code.size`,`The width and height.`],[`qr-code.sheet, .logo`,"Units: the sheet, whose `color` is the color of the modules, and the logo."]];function k(){return a({initializeComponent:e=>{{let n=t(`p`,{initializeComponent:e=>{e.class.add(`lead`);let n=t(l,{text:`A QR code, drawn as vectors so that it stays sharp at any size. It has no dependencies, chooses the smallest version that holds the text, and can carry a logo.`,runover:{},childs:[]});e.controls.add(n)}},1);e.controls.add(n);let r=t(o,{anchor:`import`,title:`Import`,runover:{},childs:[t(c,{code:`
import { QRCode } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(r);let i=t(o,{anchor:`basic`,title:`A code from a text`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"`value` is the text of the code, and the code follows it. Change the text to see the code grow.",runover:{},childs:[]});e.controls.add(n)}},1),t(s,{stack:!0,files:x(`Basic.tsx`),runover:{},childs:[t(g,{runover:{},childs:[]})]})]});e.controls.add(i);let a=t(o,{anchor:`levels`,title:`Error correction`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"`level` sets how much of the code can be damaged. A higher level holds less text, so the code grows.",runover:{},childs:[]});e.controls.add(n)}},1),t(s,{stack:!0,files:x(`Levels.tsx`),runover:{},childs:[t(v,{runover:{},childs:[]})]})]});e.controls.add(a);let d=t(o,{anchor:`logo`,title:`A logo`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"`logo` puts an image in the middle, which takes the place of some modules. Level `H` restores what it covers. `logoSize` sets its share, at most `0.3`.",runover:{},childs:[]});e.controls.add(n)}},1),t(s,{stack:!0,files:x(`Logo.tsx`),runover:{},childs:[t(y,{runover:{},childs:[]})]})]});e.controls.add(d);let f=t(o,{anchor:`export`,title:`Creating an image`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"`toDataURL()` and `toSVG()` give an image, in black on white unless you set other colors. `onEncodeFailed` occurs when a text does not fit in a code.",runover:{},childs:[]});e.controls.add(n)}},1),t(s,{stack:!0,files:x(`Export.tsx`),runover:{},childs:[t(_,{runover:{},childs:[]})]})]});e.controls.add(f);let p=t(o,{anchor:`programmatic`,title:`Programmatic use`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"`new QRCode(props)` creates the code without JSX. Each prop is also a property.",runover:{},childs:[]});e.controls.add(n)}},1),t(s,{stack:!0,files:x(`Programmatic.tsx`),runover:{},childs:[t(b,{runover:{},childs:[]})]})]});e.controls.add(p);let m=t(o,{anchor:`api`,title:`API reference`,runover:{},childs:[t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Props`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Prop`,`Type`,`Default`,`Description`],rows:S,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Properties and methods`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Member`,`Type`,`Description`],rows:C,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Image options`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Events`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Event`,`Type`,`Description`],rows:T,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Accessibility`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Topic`,`Details`],rows:E,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Styling hooks`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Hook`,`Description`],rows:D,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Design tokens`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Token`,`Description`],rows:O,runover:{},childs:[]})]});e.controls.add(m)}}})}export{k as default};