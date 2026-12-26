import{ir as e,n as t,or as n,rr as r}from"./next-id-sH4ItmBr.js";import{i,n as a,o,r as s,t as c}from"./docs-CYW29hXN.js";import{t as l}from"./sources-BXVvOiIY.js";import{t as u}from"./LoadPanel-BOD1Tnna.js";import{t as d}from"./Panel-BH7qE2E4.js";import{t as f}from"./Stack-DFIlUcWi.js";import{t as p}from"./TextBox-Cl5A_8Et.js";function m(){let e=n({loading:!1,result:``}),i,a=()=>{e.loading=!0,e.result=``,setTimeout(()=>{e.loading=!1,e.result=`Orders loaded.`},1800)};return r(f,{gap:`md`,style:`inline-size: 100%`,runover:{},childs:[r(d,{class:`lp-panel`,variant:`outline`,padding:`md`,style:`min-block-size: 10rem`,ref:e=>i=e,runover:{},childs:[r(f,{orientation:`horizontal`,align:`control`,runover:{},childs:[r(p,{label:`Customer`,value:`Ada`,runover:{},childs:[]}),r(t,{text:`Load orders`,tone:`accent`,runover:{initializeComponent:e=>{e.motif.on(`click`,a)}},childs:[]})]})]}),r(u,{target:()=>i,message:`Loading orders`,delay:200,runover:{initializeComponent:t=>{t.bindings.model(()=>e.loading,t=>{let n=e;n!=null&&typeof n.loading!=`function`&&(n.loading=t)})}},childs:[]}),r(`output`,{initializeComponent:t=>{t.class.add(`lp-result`),t.bindings.method(()=>e.result)}},1)]})}function h(){let e=n({clear:!1,bare:!1,words:!1}),i,a,o,s=t=>{e[t]=!0,setTimeout(()=>e[t]=!1,2500)};return r(f,{orientation:`horizontal`,wrap:!0,align:`center`,style:`inline-size: 100%`,runover:{},childs:[r(d,{variant:`outline`,padding:`md`,style:`min-inline-size: 16rem; min-block-size: 9rem`,ref:e=>i=e,runover:{},childs:[r(t,{text:`No shade`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>s(`clear`))}},childs:[]})]}),r(u,{target:()=>i,shade:!1,closeOnOutside:!0,runover:{initializeComponent:t=>{t.bindings.model(()=>e.clear,t=>{let n=e;n!=null&&typeof n.clear!=`function`&&(n.clear=t)})}},childs:[]}),r(d,{variant:`outline`,padding:`md`,style:`min-inline-size: 16rem; min-block-size: 9rem`,ref:e=>a=e,runover:{},childs:[r(t,{text:`No pane`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>s(`bare`))}},childs:[]})]}),r(u,{target:()=>a,showPane:!1,runover:{initializeComponent:t=>{t.bindings.model(()=>e.bare,t=>{let n=e;n!=null&&typeof n.bare!=`function`&&(n.bare=t)})}},childs:[]}),r(d,{variant:`outline`,padding:`md`,style:`min-inline-size: 16rem; min-block-size: 9rem`,ref:e=>o=e,runover:{},childs:[r(t,{text:`Words only`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>s(`words`))}},childs:[]})]}),r(u,{target:()=>o,showIndicator:!1,message:`Please wait`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.words,t=>{let n=e;n!=null&&typeof n.words!=`function`&&(n.words=t)})}},childs:[]})]})}function g(){let e=n({told:``}),i=null,a=new u({message:`Building the report…`,cancelable:!0,onCancel:()=>{i&&clearTimeout(i),i=null,e.told=`Cancelled.`}}),o=()=>{e.told=``,a.show(),i=setTimeout(()=>{i=null,a.hide(),e.told=`The report is ready.`},4e3)};return r(f,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(t,{text:`Build the report`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,o)}},childs:[]}),r(`span`,{onConfig:e=>e.controls.add(a)}),r(`output`,{initializeComponent:t=>{t.class.add(`lp-told`),t.bindings.method(()=>e.told)}},1)]})}var _=l(Object.assign({"./examples/Container.tsx":`import { reactive } from '@motifx/core';\r
import { Button, LoadPanel, Panel, Stack, TextBox } from '@motifx-community/ui';\r
\r
/** A load panel over a panel while its orders load: bound with x-model, shown after a short delay. */\r
export default function Container() {\r
    const s = reactive({ loading: false, result: '' });\r
    let panel!: Panel;\r
\r
    // Simulates a server call.\r
    const load = () => {\r
        s.loading = true;\r
        s.result = '';\r
        setTimeout(() => {\r
            s.loading = false;\r
            s.result = 'Orders loaded.';\r
        }, 1800);\r
    };\r
\r
    return (\r
        <Stack gap="md" style="inline-size: 100%">\r
            <Panel class="lp-panel" variant="outline" padding="md" style="min-block-size: 10rem" ref={(c: Panel) => (panel = c)}>\r
                <Stack orientation="horizontal" align="control">\r
                    <TextBox label="Customer" value="Ada" />\r
                    <Button text="Load orders" tone="accent" onclick={load} />\r
                </Stack>\r
            </Panel>\r
            <LoadPanel target={() => panel} message="Loading orders" delay={200} x-model={() => s.loading} />\r
            <output class="lp-result">{() => s.result}</output>\r
        </Stack>\r
    );\r
}\r
`,"./examples/Options.tsx":`import { reactive } from '@motifx/core';\r
import { Button, LoadPanel, Panel, Stack } from '@motifx-community/ui';\r
\r
/** Without the shade, the panel or the indicator. A click on the shade can hide it. */\r
export default function Options() {\r
    const s = reactive({ clear: false, bare: false, words: false });\r
    let clear!: Panel;\r
    let bare!: Panel;\r
    let words!: Panel;\r
    const flash = (key: 'clear' | 'bare' | 'words') => {\r
        s[key] = true;\r
        setTimeout(() => (s[key] = false), 2500);\r
    };\r
    return (\r
        <Stack orientation="horizontal" wrap align="center" style="inline-size: 100%">\r
            <Panel variant="outline" padding="md" style="min-inline-size: 16rem; min-block-size: 9rem" ref={(c: Panel) => (clear = c)}>\r
                <Button text="No shade" variant="outline" onclick={() => flash('clear')} />\r
            </Panel>\r
            <LoadPanel target={() => clear} shade={false} x-model={() => s.clear} closeOnOutside />\r
            <Panel variant="outline" padding="md" style="min-inline-size: 16rem; min-block-size: 9rem" ref={(c: Panel) => (bare = c)}>\r
                <Button text="No pane" variant="outline" onclick={() => flash('bare')} />\r
            </Panel>\r
            <LoadPanel target={() => bare} showPane={false} x-model={() => s.bare} />\r
            <Panel variant="outline" padding="md" style="min-inline-size: 16rem; min-block-size: 9rem" ref={(c: Panel) => (words = c)}>\r
                <Button text="Words only" variant="outline" onclick={() => flash('words')} />\r
            </Panel>\r
            <LoadPanel target={() => words} showIndicator={false} message="Please wait" x-model={() => s.words} />\r
        </Stack>\r
    );\r
}\r
`,"./examples/Page.tsx":`import { reactive } from '@motifx/core';\r
import { Button, LoadPanel, Stack } from '@motifx-community/ui';\r
\r
/** Over the whole page, with a Cancel button: the work stops when it is pressed (or on Escape). */\r
export default function Page() {\r
    const s = reactive({ told: '' });\r
    let timer: ReturnType<typeof setTimeout> | null = null;\r
    const panel = new LoadPanel({\r
        message: 'Building the report…',\r
        cancelable: true,\r
        onCancel: () => {\r
            if (timer) clearTimeout(timer);\r
            timer = null;\r
            s.told = 'Cancelled.';\r
        }\r
    });\r
    const start = () => {\r
        s.told = '';\r
        panel.show();\r
        timer = setTimeout(() => {\r
            timer = null;\r
            panel.hide();\r
            s.told = 'The report is ready.';\r
        }, 4000);\r
    };\r
    return (\r
        <Stack orientation="horizontal" wrap align="center">\r
            <Button text="Build the report" variant="outline" onclick={start} />\r
            <span onConfig={c => c.controls.add(panel)} />\r
            <output class="lp-told">{() => s.told}</output>\r
        </Stack>\r
    );\r
}\r
`})),v=[[`target`,"`Bind<ComponentBase | null>`","`null`","The area to cover, a component. `null` covers the whole page."],[`message`,"`Bind<string>`",`The kit string “Loading…”`,"The message below the indicator. This is the same property as `text`."],[`value`,"`Bind<boolean>`","`false`","Indicates whether the panel is shown. `x-model` provides two-way binding."],[`delay`,"`Bind<number>`","`0`",`The delay in milliseconds before it appears. Hiding it before then shows nothing.`],[`shade`,"`Bind<boolean>`","`true`",`Dims the covered area.`],[`showPane`,"`Bind<boolean>`","`true`",`Shows the box behind the indicator and the message.`],[`showIndicator`,"`Bind<boolean>`","`true`",`Shows the rotating indicator (the kit spinner).`],[`cancelable`,"`Bind<boolean>`","`false`",`Shows a Cancel button in the panel. Escape activates it too.`],[`cancelText`,"`Bind<string>`",`The kit string “Cancel”`,`The button text.`],[`closeOnOutside`,"`Bind<boolean>`","`false`",`Clicking the shade hides the panel.`]],y=[[`onShown, onHidden`,`event`,`Occur when the panel appears (after its delay) and when it is hidden.`],[`onCancel`,`event`,`Occurs when the Cancel button or Escape is pressed. The panel hides afterward.`],[`show(), hide(), cancel()`,"`boolean` / `void`","Programmatic control. `show()` returns `false` while the panel is shown or waiting for its delay."],[`isShown`,`read-only`,`Indicates whether the panel is currently on screen.`],[`spinner, cancelButton`,`read-only`,`The kit spinner and button in the panel.`]],b=[[`Covering a container`,"The panel is placed inside the container, above its content. The container gets `aria-busy`, and the content under the panel is inert, so it cannot be clicked or focused."],[`Over the page`,"Without a `target`, the panel covers the viewport and the rest of the page is inert."],[`Focus`,`Focus moves from the content underneath to the panel (to the Cancel button if there is one) and returns to its original position when the panel hides.`],[`Delay`,"Quick operations show nothing. The panel appears after `delay`, and hiding it before then cancels it."],[`Spinner.cover`,"The kit spinner can cover a container with a single call (`Spinner.cover`). LoadPanel is the full component, with the panel, message, delay and button."]],x=[[`Pane`,"A `status` region. The message is announced when the panel appears and when it changes."],[`Indicator`,`Decorative. The message describes what is happening.`],[`Under it`,"`inert` and `aria-busy`, so screen readers skip the content and it cannot receive clicks or focus."],[`Cancel`,`A kit button named in the kit language. Escape activates it.`]],S=[[`.mx-load-panel`,"The layer. `data-shade`, `data-pane`, `data-page`."],[`.mx-load-panel__pane`,`The panel.`],[`.mx-load-panel__indicator, .mx-load-panel__message, .mx-load-panel__cancel`,`The spinner, the message and the button.`]],C=[[`load-panel.shade, .pane, .message`,"Units: the layer (`shaded`), the panel (`shown`) and the message."],[`load-panel.cancel`,"Place: the appearance of the Cancel button (`variant`)."],[`load-panel.padding, .gap`,`The minimum distance to the edge of the covered area, and the space between the indicator, message and button.`]];function w(){return e({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(s,{text:`A loading overlay for a container or the whole page. It includes a shade, a panel with the kit spinner and a message, and a Cancel button when the operation can be stopped. The content underneath is unavailable while it is shown, and focus returns afterward.`,runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(i,{anchor:`import`,title:`Import`,runover:{},childs:[r(o,{code:`
import { LoadPanel } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let l=r(i,{anchor:`ways`,title:`Covering a container`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(s,{text:"`target` specifies the component to cover. `value` or `x-model` shows and hides the panel, or you can call `show()` and `hide()`. `delay` keeps it from flashing during quick operations.",runover:{},childs:[]});e.controls.add(t)}},1),r(a,{stack:!0,files:_(`Container.tsx`),runover:{},childs:[r(m,{runover:{},childs:[]})]})]});e.controls.add(l);let u=r(i,{anchor:`page`,title:`Covering the page, with Cancel`,runover:{},childs:[r(a,{files:_(`Page.tsx`),runover:{},childs:[r(g,{runover:{},childs:[]})]})]});e.controls.add(u);let d=r(i,{anchor:`options`,title:`Shade, panel and indicator`,runover:{},childs:[r(a,{stack:!0,files:_(`Options.tsx`),runover:{},childs:[r(h,{runover:{},childs:[]})]})]});e.controls.add(d);let f=r(i,{anchor:`behaviour`,title:`Behavior`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:b,runover:{},childs:[]})]});e.controls.add(f);let p=r(i,{anchor:`a11y`,title:`Accessibility`,runover:{},childs:[r(c,{head:[`Topic`,`Details`],rows:x,runover:{},childs:[]})]});e.controls.add(p);let w=r(i,{anchor:`styling`,title:`Styling`,runover:{},childs:[r(c,{head:[`Hook`,`Description`],rows:S,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Component tokens`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Token`,`Description`],rows:C,runover:{},childs:[]})]});e.controls.add(w);let T=r(i,{anchor:`api`,title:`API reference`,runover:{},childs:[r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Props`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Prop`,`Type`,`Default`,`Description`],rows:v,runover:{},childs:[]}),r(`h3`,{initializeComponent:e=>{let t=r(s,{text:`Events, properties and methods`,runover:{},childs:[]});e.controls.add(t)}},1),r(c,{head:[`Member`,`Type`,`Description`],rows:y,runover:{},childs:[]})]});e.controls.add(T)}}})}export{w as default};