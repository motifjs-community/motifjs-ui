import{cr as e,dr as t,er as n,lr as r,n as i,ur as a}from"./next-id-BwNDjCpS.js";import{i as o,n as s,o as c,r as l,t as u}from"./docs-pZyFwwqe.js";import{t as d}from"./sources-BXVvOiIY.js";import{t as f}from"./QRCode-DZtGKa_k.js";import{t as p}from"./Stack-C8j7XL47.js";import{t as m}from"./TextBox-CvilYyPJ.js";import{t as h}from"./ButtonGroup-3KIScfif.js";function g(){let n=t({text:`https://ui.motifjs.com`});return e(p,{gap:`md`,runover:{},childs:[e(m,{label:`Text`,runover:{initializeComponent:e=>{e.bindings.model(()=>n.text,e=>{let t=n;t!=null&&typeof t.text!=`function`&&(t.text=e)})}},childs:[]}),e(f,{class:`qr-basic`,value:()=>n.text,runover:{},childs:[]})]})}function _(){let n=t({image:``}),r;return e(p,{gap:`md`,runover:{},childs:[e(f,{ref:e=>r=e,class:`qr-export`,value:`Printed with the order`,runover:{},childs:[]}),e(i,{text:`Create the image`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>n.image=r.toDataURL(`image/png`,{size:256}))}},childs:[]}),e({initializeComponent:t=>{t.bindings.when(()=>{try{if(n&&n.image!==null&&n.image!==void 0)return n.image}catch(e){return a(e),null}},t=>e(`img`,{initializeComponent:e=>{e.attr.add({alt:`The code as an image`,src:()=>n.image}),e.class.add(`qr-image`)}},1))}})]})}function v(){let n=t({level:`M`});return e(p,{gap:`md`,runover:{},childs:[e(h,{label:`Error correction`,items:[{value:`L`,text:`L`},{value:`M`,text:`M`},{value:`Q`,text:`Q`},{value:`H`,text:`H`}],runover:{initializeComponent:e=>{e.bindings.model(()=>n.level,e=>{let t=n;t!=null&&typeof t.level!=`function`&&(t.level=e)})}},childs:[]}),e(f,{class:`qr-level`,value:`https://ui.motifjs.com/qrcode`,level:()=>n.level,size:200,runover:{},childs:[]})]})}function y(){return e(f,{class:`qr-logo`,value:`https://ui.motifjs.com/qrcode`,level:`H`,logo:`/favicon.svg`,size:220,runover:{},childs:[]})}var b=class extends n{constructor(){super(`div`);let e=new f({value:`First`,size:140}),t=new i({text:`Change the text`,variant:`outline`,onclick:()=>e.value=`Second`}),n=new p({gap:`md`});n.controls.add(e,t),this.controls.add(n)}};b.elementTag=`div`;var x=d(Object.assign({"./examples/Basic.tsx":`import { reactive } from '@motifx/core';\r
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
`})),S=[[`value`,"`Bind<string>`","`''`",`The text of the code. It may hold any characters.`],[`level`,"`Bind<'L' | 'M' | 'Q' | 'H'>`","`'M'`",`How much of the code can be damaged: about 7, 15, 25 or 30 percent.`],[`size`,"`Bind<number | null>`",`From the design language`,`The width and height in pixels.`],[`margin`,"`Bind<number>`","`4`","The quiet zone around the code, in modules. Readers need at least `4`."],[`logo`,"`Bind<string | null>`","`null`","The address of an image in the middle of the code. Use level `H` with it."],[`logoSize`,"`Bind<number>`","`0.2`","The share of the code the logo covers, at most `0.3`."],[`label`,"`Bind<string>`",`The kit string “QR code: …”`,`The accessible name.`]],C=[[`isInvalid`,"`boolean`",`Indicates that the value could not be drawn.`],[`modules`,"`number`",`The number of modules along a side of the code, without its margin.`],[`toSVG(options?)`,"`string`",`The code as an SVG document. The logo is not part of it.`],[`toDataURL(type?, options?)`,"`string`",`The code as a data URL, a PNG by default. The logo is not part of it.`]],w=[[`size`,"`number`","`512`",`The width and height in pixels, rounded to whole modules.`],[`color`,"`string`","`'#000000'`",`The color of the modules.`],[`background`,"`string`","`'#ffffff'`",`The background.`]],T=[[`onEncodeFailed`,"`{ value, source }`",`Occurs when the text does not fit in a code, which then draws nothing.`]],E=[[`Name`,"The code has the role `img`, and its name holds the text, so a screen reader can read it."],[`Colors`,`A code stays dark on a light sheet in every theme, as readers expect.`],[`Size`,`For printing, keep a module at least 0.4 mm wide, and leave the quiet zone in place.`]],D=[[`.mx-qr-code`,"The sheet. `data-invalid` says the value could not be drawn."],[`.mx-qr-code__svg, .mx-qr-code__logo`,`The code and the logo.`]],O=[[`qr-code.size`,`The width and height.`],[`qr-code.sheet, .logo`,"Units: the sheet, whose `color` is the color of the modules, and the logo."]];function k(){return r({initializeComponent:t=>{{let n=e(`p`,{initializeComponent:t=>{t.class.add(`lead`);let n=e(l,{text:`A QR code, drawn as vectors so that it stays sharp at any size. It has no dependencies, chooses the smallest version that holds the text, and can carry a logo.`,runover:{},childs:[]});t.controls.add(n)}},1);t.controls.add(n);let r=e(o,{anchor:`import`,title:`Import`,runover:{},childs:[e(c,{code:`
import { QRCode } from '@motifx-community/ui';
`,runover:{},childs:[]})]});t.controls.add(r);let i=e(o,{anchor:`basic`,title:`A code from a text`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(l,{text:"`value` is the text of the code, and the code follows it. Change the text to see the code grow.",runover:{},childs:[]});t.controls.add(n)}},1),e(s,{stack:!0,files:x(`Basic.tsx`),runover:{},childs:[e(g,{runover:{},childs:[]})]})]});t.controls.add(i);let a=e(o,{anchor:`levels`,title:`Error correction`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(l,{text:"`level` sets how much of the code can be damaged. A higher level holds less text, so the code grows.",runover:{},childs:[]});t.controls.add(n)}},1),e(s,{stack:!0,files:x(`Levels.tsx`),runover:{},childs:[e(v,{runover:{},childs:[]})]})]});t.controls.add(a);let d=e(o,{anchor:`logo`,title:`A logo`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(l,{text:"`logo` puts an image in the middle, which takes the place of some modules. Level `H` restores what it covers. `logoSize` sets its share, at most `0.3`.",runover:{},childs:[]});t.controls.add(n)}},1),e(s,{stack:!0,files:x(`Logo.tsx`),runover:{},childs:[e(y,{runover:{},childs:[]})]})]});t.controls.add(d);let f=e(o,{anchor:`export`,title:`Creating an image`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(l,{text:"`toDataURL()` and `toSVG()` give an image, in black on white unless you set other colors. `onEncodeFailed` occurs when a text does not fit in a code.",runover:{},childs:[]});t.controls.add(n)}},1),e(s,{stack:!0,files:x(`Export.tsx`),runover:{},childs:[e(_,{runover:{},childs:[]})]})]});t.controls.add(f);let p=e(o,{anchor:`programmatic`,title:`Programmatic use`,runover:{},childs:[e(`p`,{initializeComponent:t=>{let n=e(l,{text:"`new QRCode(props)` creates the code without JSX. Each prop is also a property.",runover:{},childs:[]});t.controls.add(n)}},1),e(s,{stack:!0,files:x(`Programmatic.tsx`),runover:{},childs:[e(b,{runover:{},childs:[]})]})]});t.controls.add(p);let m=e(o,{anchor:`api`,title:`API reference`,runover:{},childs:[e(`h3`,{initializeComponent:t=>{let n=e(l,{text:`Props`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{head:[`Prop`,`Type`,`Default`,`Description`],rows:S,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(l,{text:`Properties and methods`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{head:[`Member`,`Type`,`Description`],rows:C,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(l,{text:`Image options`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(l,{text:`Events`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{head:[`Event`,`Type`,`Description`],rows:T,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(l,{text:`Accessibility`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{head:[`Topic`,`Details`],rows:E,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(l,{text:`Styling hooks`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{head:[`Hook`,`Description`],rows:D,runover:{},childs:[]}),e(`h3`,{initializeComponent:t=>{let n=e(l,{text:`Design tokens`,runover:{},childs:[]});t.controls.add(n)}},1),e(u,{head:[`Token`,`Description`],rows:O,runover:{},childs:[]})]});t.controls.add(m)}}})}export{k as default};