import{Kn as e,er as t,n,nr as r,rr as i,tr as a}from"./next-id-DbvtDfrt.js";import{i as o,n as s,o as c,r as l,t as u}from"./docs-DbRScy4v.js";import{t as d}from"./sources-BXVvOiIY.js";import{t as f}from"./Barcode-C9yxNhYT.js";import{t as p}from"./Stack-DWR3HM66.js";import{t as m}from"./TextBox-rpjNbQEf.js";function h(){let e=i({image:``}),a;return t(p,{gap:`md`,runover:{},childs:[t(f,{ref:e=>a=e,class:`bc-export`,value:`LABEL-42`,runover:{},childs:[]}),t(n,{text:`Create the image`,variant:`outline`,runover:{initializeComponent:t=>{t.motif.on(`click`,()=>e.image=a.toDataURL(`image/png`,{scale:2}))}},childs:[]}),t({initializeComponent:n=>{n.bindings.when(()=>{try{if(e&&e.image!==null&&e.image!==void 0)return e.image}catch(e){return r(e),null}},n=>t(`img`,{initializeComponent:t=>{t.attr.add({alt:`The code as an image`,src:()=>e.image}),t.class.add(`bc-image`)}},1))}})]})}function g(){return t(p,{gap:`md`,runover:{},childs:[t(f,{class:`bc-128`,format:`code128`,value:`ORDER-2026-118`,runover:{},childs:[]}),t(f,{class:`bc-39`,format:`code39`,value:`PART-77`,runover:{},childs:[]}),t(f,{class:`bc-13`,format:`ean13`,value:`400638133393`,runover:{},childs:[]}),t(f,{class:`bc-8`,format:`ean8`,value:`9638507`,runover:{},childs:[]}),t(f,{class:`bc-upc`,format:`upca`,value:`03600029145`,runover:{},childs:[]}),t(f,{class:`bc-itf`,format:`itf`,value:`1234567890`,runover:{},childs:[]})]})}function _(){return t(p,{gap:`md`,runover:{},childs:[t(f,{class:`bc-large`,value:`LARGE-1`,moduleWidth:3,height:96,runover:{},childs:[]}),t(f,{class:`bc-plain`,value:`NO-TEXT`,showText:!1,runover:{},childs:[]})]})}var v=class extends e{constructor(){super(`div`);let e=new f({value:`FIRST`}),t=new n({text:`Change the value`,variant:`outline`,onclick:()=>e.value=`SECOND`}),r=new p({gap:`md`});r.controls.add(e,t),this.controls.add(r)}};v.elementTag=`div`;function y(){let e=i({value:`4006381333931`,told:``});return t(p,{gap:`md`,runover:{},childs:[t(m,{label:`EAN-13`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.value,t=>{let n=e;n!=null&&typeof n.value!=`function`&&(n.value=t)})}},childs:[]}),t(f,{class:`bc-valid`,format:`ean13`,value:()=>e.value,onEncodeFailed:t=>e.told=`“${t.value}” is not a valid EAN-13.`,runover:{},childs:[]}),t(`output`,{initializeComponent:t=>{t.class.add(`bc-told`),t.bindings.method(()=>e.told)}},1)]})}var b=d(Object.assign({"./examples/Export.tsx":`import { reactive } from '@motifx/core';\r
import { Barcode, Button, Stack } from '@motifx-community/ui';\r
\r
/** An image of the code, with its text, to download or print. */\r
export default function Export() {\r
    const s = reactive({ image: '' });\r
    let code!: Barcode;\r
    return (\r
        <Stack gap="md">\r
            <Barcode ref={(x: Barcode) => (code = x)} class="bc-export" value="LABEL-42" />\r
            <Button text="Create the image" variant="outline" onclick={() => (s.image = code.toDataURL('image/png', { scale: 2 }))} />\r
            {s.image && <img class="bc-image" alt="The code as an image" src={() => s.image} />}\r
        </Stack>\r
    );\r
}\r
`,"./examples/Formats.tsx":`import { Barcode, Stack } from '@motifx-community/ui';\r
\r
/** Each format, with a value it can hold. */\r
export default function Formats() {\r
    return (\r
        <Stack gap="md">\r
            <Barcode class="bc-128" format="code128" value="ORDER-2026-118" />\r
            <Barcode class="bc-39" format="code39" value="PART-77" />\r
            <Barcode class="bc-13" format="ean13" value="400638133393" />\r
            <Barcode class="bc-8" format="ean8" value="9638507" />\r
            <Barcode class="bc-upc" format="upca" value="03600029145" />\r
            <Barcode class="bc-itf" format="itf" value="1234567890" />\r
        </Stack>\r
    );\r
}\r
`,"./examples/Options.tsx":`import { Barcode, Stack } from '@motifx-community/ui';\r
\r
/** The size of the bars, and a code without its text. */\r
export default function Options() {\r
    return (\r
        <Stack gap="md">\r
            <Barcode class="bc-large" value="LARGE-1" moduleWidth={3} height={96} />\r
            <Barcode class="bc-plain" value="NO-TEXT" showText={false} />\r
        </Stack>\r
    );\r
}\r
`,"./examples/Programmatic.tsx":`import { Component } from '@motifx/core';\r
import { Barcode, Button, Stack } from '@motifx-community/ui';\r
\r
/** A code created programmatically. Each prop is also a property that can be set later. */\r
export default class Programmatic extends Component<HTMLDivElement> {\r
    constructor() {\r
        super('div');\r
        const code = new Barcode({ value: 'FIRST' });\r
        const next = new Button({ text: 'Change the value', variant: 'outline', onclick: () => (code.value = 'SECOND') });\r
        const stack = new Stack({ gap: 'md' });\r
        stack.controls.add(code, next);\r
        this.controls.add(stack);\r
    }\r
}\r
`,"./examples/Validation.tsx":`import { reactive } from '@motifx/core';\r
import { Barcode, Stack, TextBox } from '@motifx-community/ui';\r
\r
/** A value the format cannot hold draws nothing and raises \`onEncodeFailed\`. An EAN refuses a wrong check digit. */\r
export default function Validation() {\r
    const s = reactive({ value: '4006381333931', told: '' });\r
    return (\r
        <Stack gap="md">\r
            <TextBox label="EAN-13" x-model={() => s.value} />\r
            <Barcode\r
                class="bc-valid"\r
                format="ean13"\r
                value={() => s.value}\r
                onEncodeFailed={e => (s.told = \`“\${e.value}” is not a valid EAN-13.\`)}\r
            />\r
            <output class="bc-told">{() => s.told}</output>\r
        </Stack>\r
    );\r
}\r
`})),x=[[`code128`,`Any ASCII text`,`The default, for labels, shipping and stock. Digits are packed in pairs, so it stays short.`],[`code39`,"Capitals, digits and `- . $ / + %` and space",`Older industrial labels. Lower-case letters become capitals.`],[`ean13`,`12 or 13 digits`,`Retail products. The check digit is worked out, and a wrong one is refused.`],[`ean8`,`7 or 8 digits`,`Small retail products.`],[`upca`,`11 or 12 digits`,`Retail products in North America.`],[`itf`,`Digits`,`Interleaved 2 of 5, for cartons. An odd number of digits gets a leading zero.`]],S=[[`value`,"`Bind<string>`","`''`",`The value of the code.`],[`format`,"`Bind<BarcodeFormat>`","`'code128'`",`The kind of barcode.`],[`checkDigit`,"`Bind<boolean>`","`false`",`Adds the optional check character of Code 39.`],[`moduleWidth`,"`Bind<number>`","`2`",`The width of the thinnest bar in pixels.`],[`height`,"`Bind<number | null>`",`From the design language`,`The height of the bars in pixels.`],[`margin`,"`Bind<number>`","`10`",`The quiet zone at each side, in modules. Readers need it.`],[`showText`,"`Bind<boolean>`","`true`",`Shows the text under the bars.`],[`label`,"`Bind<string>`",`The kit string “Barcode: …”`,`The accessible name.`]],C=[[`isInvalid`,"`boolean`",`Indicates that the value could not be drawn.`],[`codeText`,"`string`",`The text under the bars, with the check digit where the format has one.`],[`toSVG(options?)`,"`string`",`The code as an SVG document, with its text.`],[`toDataURL(type?, options?)`,"`string`",`The code as a data URL, a PNG by default.`]],w=[[`scale`,"`number`","`2`",`The width of a module in pixels.`],[`color`,"`string`","`'#000000'`",`The color of the bars and the text.`],[`background`,"`string`","`'#ffffff'`",`The background.`]],T=[[`onEncodeFailed`,"`{ value, format, source }`",`Occurs when the format cannot hold the value, which then draws nothing.`]],E=[[`Name`,"The code has the role `img`, and its name holds the value, so a screen reader can read it."],[`Colors`,`A code stays dark on a light sheet in every theme, as readers expect.`],[`Width`,`A narrow parent scrolls the code rather than squeezing its bars, which would stop it reading.`]],D=[[`.mx-barcode`,"The sheet. `data-invalid` says the value could not be drawn."],[`.mx-barcode__svg, .mx-barcode__text`,`The bars and the text.`]],O=[[`barcode.height`,`The height of the bars.`],[`barcode.sheet, .text`,"Units: the sheet, whose `color` is the color of the bars, and the text."]];function k(){return a({initializeComponent:e=>{{let n=t(`p`,{initializeComponent:e=>{e.class.add(`lead`);let n=t(l,{text:`A linear barcode, drawn as vectors: Code 128, Code 39, EAN-13, EAN-8, UPC-A or Interleaved 2 of 5. It has no dependencies, works out check digits and refuses a value the format cannot hold.`,runover:{},childs:[]});e.controls.add(n)}},1);e.controls.add(n);let r=t(o,{anchor:`import`,title:`Import`,runover:{},childs:[t(c,{code:`
import { Barcode } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(r);let i=t(o,{anchor:`formats`,title:`Formats`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"`format` sets the kind of barcode, and `value` what it holds.",runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Format`,`Value`,`Description`],rows:x,runover:{},childs:[]}),t(s,{stack:!0,files:b(`Formats.tsx`),runover:{},childs:[t(g,{runover:{},childs:[]})]})]});e.controls.add(i);let a=t(o,{anchor:`options`,title:`Size and text`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"`moduleWidth` and `height` set the size of the bars, and `showText` the text under them. Keep the bars wide enough for the distance it is read from.",runover:{},childs:[]});e.controls.add(n)}},1),t(s,{stack:!0,files:b(`Options.tsx`),runover:{},childs:[t(_,{runover:{},childs:[]})]})]});e.controls.add(a);let d=t(o,{anchor:`validation`,title:`Values that do not fit`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"A value the format cannot hold draws nothing and raises `onEncodeFailed`. Change the last digit of this EAN-13 to see it refused.",runover:{},childs:[]});e.controls.add(n)}},1),t(s,{stack:!0,files:b(`Validation.tsx`),runover:{},childs:[t(y,{runover:{},childs:[]})]})]});e.controls.add(d);let f=t(o,{anchor:`export`,title:`Creating an image`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"`toDataURL()` and `toSVG()` give an image with the text under the bars, in black on white unless you set other colors.",runover:{},childs:[]});e.controls.add(n)}},1),t(s,{stack:!0,files:b(`Export.tsx`),runover:{},childs:[t(h,{runover:{},childs:[]})]})]});e.controls.add(f);let p=t(o,{anchor:`programmatic`,title:`Programmatic use`,runover:{},childs:[t(`p`,{initializeComponent:e=>{let n=t(l,{text:"`new Barcode(props)` creates the code without JSX. Each prop is also a property.",runover:{},childs:[]});e.controls.add(n)}},1),t(s,{stack:!0,files:b(`Programmatic.tsx`),runover:{},childs:[t(v,{runover:{},childs:[]})]})]});e.controls.add(p);let m=t(o,{anchor:`api`,title:`API reference`,runover:{},childs:[t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Props`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Prop`,`Type`,`Default`,`Description`],rows:S,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Properties and methods`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Member`,`Type`,`Description`],rows:C,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Image options`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Prop`,`Type`,`Default`,`Description`],rows:w,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Events`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Event`,`Type`,`Description`],rows:T,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Accessibility`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Topic`,`Details`],rows:E,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Styling hooks`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Hook`,`Description`],rows:D,runover:{},childs:[]}),t(`h3`,{initializeComponent:e=>{let n=t(l,{text:`Design tokens`,runover:{},childs:[]});e.controls.add(n)}},1),t(u,{head:[`Token`,`Description`],rows:O,runover:{},childs:[]})]});e.controls.add(m)}}})}export{k as default};