import{B as e,I as t,Kn as n,er as r,n as i,rr as a,tr as o}from"./next-id-DbvtDfrt.js";import{i as s,n as c,o as l,r as u,t as d}from"./docs-DbRScy4v.js";import{t as f}from"./sources-BXVvOiIY.js";import{t as p}from"./Stack-DWR3HM66.js";import{t as m}from"./TextBox-rpjNbQEf.js";import{t as h}from"./DateBox-BgyUSNoc.js";import{t as g}from"./NumberBox-Dfaf28vs.js";import{t as _}from"./DropDown-C76XMPaJ.js";import{t as v}from"./Pagination-B49cCih4.js";import{t as y}from"./kit-texts-Bci8iQlL.js";function b(e,n=t){n.use(e.locale);let r=e.onLocaleChanged(({locale:e})=>void n.use(e));return()=>r.dispose()}var x=e({locale:`en`,messages:{en:{greeting:`Hello {name}`,hint:`The clear button is named by the kit`},tr:{greeting:`Merhaba {name}`,hint:`Temizle düğmesini kit adlandırır`}},dom:!1}),S=class extends n{onBuilt(){this.motif.setDisposable(b(x))}view(){return r(p,{gap:`md`,runover:{},childs:[r(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(i,{text:`English`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void x.setLocale(`en`))}},childs:[]}),r(i,{text:`Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void x.setLocale(`tr`))}},childs:[]})]}),r(`p`,{initializeComponent:e=>{e.class.add(`lang-greeting`),e.bindings.method(()=>x.t(`greeting`,{name:`Ada`}))}},1),r(m,{label:()=>x.t(`hint`),value:`Clear me`,clearButton:!0,runover:{},childs:[]})]})}};S.elementTag=`div`;function C(){let e=a({amount:98765.43,day:new Date(2026,2,18)});return r(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(g,{label:`Betrag`,locale:`de-DE`,format:{style:`currency`,currency:`EUR`},runover:{initializeComponent:t=>{t.bindings.model(()=>e.amount,t=>{let n=e;n!=null&&typeof n.amount!=`function`&&(n.amount=t)})}},childs:[]}),r(h,{label:`日付`,locale:`ja-JP`,runover:{initializeComponent:t=>{t.bindings.model(()=>e.day,t=>{let n=e;n!=null&&typeof n.day!=`function`&&(n.day=t)})}},childs:[]}),r(g,{label:`The kit's locale`,format:{style:`currency`,currency:`EUR`},runover:{initializeComponent:t=>{t.bindings.model(()=>e.amount,t=>{let n=e;n!=null&&typeof n.amount!=`function`&&(n.amount=t)})}},childs:[]})]})}t.add(`de`,{close:`Schließen`,clear:`Leeren`,search:`Suchen`,noItems:`Keine Einträge`,loading:`Wird geladen…`,ok:`OK`,cancel:`Abbrechen`});function w(){return r(p,{gap:`md`,runover:{},childs:[r(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(i,{text:`Deutsch`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void t.use(`de`))}},childs:[]}),r(i,{text:`English`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void t.use(`en`))}},childs:[]})]}),r(_,{label:`Empty list`,items:[],placeholder:`Open me`,runover:{},childs:[]})]})}var T={en:{title:`Orders`,hint:`Written by the app, kept with the kit’s language`},tr:{title:`Siparişler`,hint:`Uygulama yazar, kitin diliyle birlikte değişir`}},E=class extends n{constructor(...e){super(...e),this.s=a({count:3,title:``,hint:``,records:``})}onBuilt(){this.motif.register(t.onChanged(()=>this.draw())),this.draw()}draw(){let e=t.locale.startsWith(`tr`)?T.tr:T.en;this.s.title=e.title,this.s.hint=e.hint,this.s.records=t.text(`gridRecords`,{count:this.s.count})}view(){return r(p,{gap:`md`,runover:{},childs:[r(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(i,{text:`English`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void t.use(`en`))}},childs:[]}),r(i,{text:`Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void t.use(`tr`))}},childs:[]})]}),r(`p`,{initializeComponent:e=>{let t=r(`strong`,{initializeComponent:e=>{e.class.add(`lang-own-title`);let t=r(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,this.s,`title`)},__childExpr:()=>this.s.title});e.controls.add(t)}},1);e.controls.add(t)}},1),r(`p`,{initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,this.s,`hint`)},__childExpr:()=>this.s.hint});e.controls.add(t)}},1),r(p,{orientation:`horizontal`,wrap:!0,align:`control`,runover:{},childs:[r(g,{label:`Count`,min:0,max:99,onValueChanged:()=>this.draw(),runover:{initializeComponent:e=>{e.bindings.model(()=>this.s.count,e=>{let t=this.s;t!=null&&typeof t.count!=`function`&&(t.count=e)})}},childs:[]}),r(`output`,{initializeComponent:e=>{e.class.add(`lang-records`);let t=r(`text`,{initializeComponent:e=>{e.bindings.add(`textContent`,this.s,`records`)},__childExpr:()=>this.s.records});e.controls.add(t)}},1)]})]})}};E.elementTag=`div`;function D(){let e=a({price:1234.5,when:new Date(2026,2,18)});return r(p,{gap:`md`,runover:{},childs:[r(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(i,{text:`English`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void t.use(`en`))}},childs:[]}),r(i,{text:`Türkçe`,variant:`outline`,runover:{initializeComponent:e=>{e.motif.on(`click`,()=>void t.use(`tr`))}},childs:[]}),r(`span`,{initializeComponent:e=>{let t=r(`text`,{initializeComponent:e=>{e.setText(`In use: `)}},1);e.controls.add(t);let n=r(`output`,{initializeComponent:e=>{e.class.add(`lang-locale`),e.bindings.method(()=>y.locale)}},1);e.controls.add(n)}},1)]}),r(p,{orientation:`horizontal`,wrap:!0,align:`center`,runover:{},childs:[r(g,{label:`Price`,format:{style:`currency`,currency:`EUR`},runover:{initializeComponent:t=>{t.bindings.model(()=>e.price,t=>{let n=e;n!=null&&typeof n.price!=`function`&&(n.price=t)})}},childs:[]}),r(h,{label:`When`,clearButton:!0,runover:{initializeComponent:t=>{t.bindings.model(()=>e.when,t=>{let n=e;n!=null&&typeof n.when!=`function`&&(n.when=t)})}},childs:[]})]}),r(v,{total:95,pageSizes:[10,20,50],label:`Orders`,runover:{},childs:[]})]})}var O=f(Object.assign({"./examples/Connect.tsx":`import { Component } from '@motifx/core';\r
import { createI18n } from '@motifx-community/i18n';\r
import { Button, connectI18n, Stack, TextBox } from '@motifx-community/ui';\r
\r
// The app's own translations; the kit follows their locale.\r
const i18n = createI18n({\r
    locale: 'en',\r
    messages: {\r
        en: { greeting: 'Hello {name}', hint: 'The clear button is named by the kit' },\r
        tr: { greeting: 'Merhaba {name}', hint: 'Temizle düğmesini kit adlandırır' },\r
    },\r
    dom: false,\r
});\r
\r
/** One locale for the app and the kit: \`connectI18n\` switches the kit whenever the app's translations switch. */\r
export default class Connect extends Component<HTMLDivElement> {\r
    override onBuilt(): void {\r
        this.motif.setDisposable(connectI18n(i18n));\r
    }\r
\r
    override view() {\r
        return (\r
            <Stack gap="md">\r
                <Stack orientation="horizontal" wrap align="center">\r
                    <Button text="English" variant="outline" onclick={() => void i18n.setLocale('en')} />\r
                    <Button text="Türkçe" variant="outline" onclick={() => void i18n.setLocale('tr')} />\r
                </Stack>\r
                <p class="lang-greeting">{() => i18n.t('greeting', { name: 'Ada' })}</p>\r
                <TextBox label={() => i18n.t('hint')} value="Clear me" clearButton />\r
            </Stack>\r
        );\r
    }\r
}\r
`,"./examples/Formats.tsx":`import { reactive } from '@motifx/core';\r
import { DateBox, NumberBox, Stack } from '@motifx-community/ui';\r
\r
/** A control's own \`locale\` takes precedence over the kit's: these use German and Japanese regardless of the kit language. */\r
export default function Formats() {\r
    const s = reactive({ amount: 98765.43, day: new Date(2026, 2, 18) as Date | null });\r
    return (\r
        <Stack orientation="horizontal" wrap align="center">\r
            <NumberBox label="Betrag" locale="de-DE" format={{ style: 'currency', currency: 'EUR' }} x-model={() => s.amount} />\r
            <DateBox label="日付" locale="ja-JP" x-model={() => s.day} />\r
            <NumberBox label="The kit's locale" format={{ style: 'currency', currency: 'EUR' }} x-model={() => s.amount} />\r
        </Stack>\r
    );\r
}\r
`,"./examples/OwnPack.tsx":`import { Button, DropDown, Stack, uiLocale } from '@motifx-community/ui';\r
\r
// A few German strings. Anything omitted stays in English.\r
uiLocale.add('de', {\r
    close: 'Schließen',\r
    clear: 'Leeren',\r
    search: 'Suchen',\r
    noItems: 'Keine Einträge',\r
    loading: 'Wird geladen…',\r
    ok: 'OK',\r
    cancel: 'Abbrechen',\r
});\r
\r
/** A custom pack: \`uiLocale.add\` registers strings for a language, and \`use\` switches to it. */\r
export default function OwnPack() {\r
    return (\r
        <Stack gap="md">\r
            <Stack orientation="horizontal" wrap align="center">\r
                <Button text="Deutsch" variant="outline" onclick={() => void uiLocale.use('de')} />\r
                <Button text="English" variant="outline" onclick={() => void uiLocale.use('en')} />\r
            </Stack>\r
            <DropDown label="Empty list" items={[]} placeholder="Open me" />\r
        </Stack>\r
    );\r
}\r
`,"./examples/OwnTexts.tsx":`import { Component, reactive } from '@motifx/core';\r
import { Button, NumberBox, Stack, uiLocale } from '@motifx-community/ui';\r
\r
const OWN = {\r
    en: { title: 'Orders', hint: 'Written by the app, kept with the kit’s language' },\r
    tr: { title: 'Siparişler', hint: 'Uygulama yazar, kitin diliyle birlikte değişir' },\r
};\r
\r
/** Your own texts drawn again on \`uiLocale.onChanged\`, and the kit's plural texts filled with \`uiLocale.text\`. */\r
export default class OwnTexts extends Component<HTMLDivElement> {\r
    s = reactive({ count: 3, title: '', hint: '', records: '' });\r
\r
    override onBuilt(): void {\r
        this.motif.register(uiLocale.onChanged(() => this.draw()));\r
        this.draw();\r
    }\r
\r
    draw(): void {\r
        const own = uiLocale.locale.startsWith('tr') ? OWN.tr : OWN.en;\r
        this.s.title = own.title;\r
        this.s.hint = own.hint;\r
        this.s.records = uiLocale.text('gridRecords', { count: this.s.count });\r
    }\r
\r
    override view() {\r
        return (\r
            <Stack gap="md">\r
                <Stack orientation="horizontal" wrap align="center">\r
                    <Button text="English" variant="outline" onclick={() => void uiLocale.use('en')} />\r
                    <Button text="Türkçe" variant="outline" onclick={() => void uiLocale.use('tr')} />\r
                </Stack>\r
                <p>\r
                    <strong class="lang-own-title">{this.s.title}</strong>\r
                </p>\r
                <p>{this.s.hint}</p>\r
                <Stack orientation="horizontal" wrap align="control">\r
                    <NumberBox label="Count" min={0} max={99} x-model={() => this.s.count} onValueChanged={() => this.draw()} />\r
                    <output class="lang-records">{this.s.records}</output>\r
                </Stack>\r
            </Stack>\r
        );\r
    }\r
}\r
`,"./examples/Switch.tsx":`import { reactive } from '@motifx/core';\r
import { Button, DateBox, NumberBox, Pagination, Stack, uiLocale } from '@motifx-community/ui';\r
import { kitTexts } from '../../../shared/kit-texts';\r
\r
/** The kit's language switched live: the pack is loaded first, then every control draws its texts and formats again. */\r
export default function Switch() {\r
    const s = reactive({ price: 1234.5, when: new Date(2026, 2, 18) as Date | null });\r
    return (\r
        <Stack gap="md">\r
            <Stack orientation="horizontal" wrap align="center">\r
                <Button text="English" variant="outline" onclick={() => void uiLocale.use('en')} />\r
                <Button text="Türkçe" variant="outline" onclick={() => void uiLocale.use('tr')} />\r
                <span>\r
                    In use: <output class="lang-locale">{() => kitTexts.locale}</output>\r
                </span>\r
            </Stack>\r
            <Stack orientation="horizontal" wrap align="center">\r
                <NumberBox label="Price" x-model={() => s.price} format={{ style: 'currency', currency: 'EUR' }} />\r
                <DateBox label="When" x-model={() => s.when} clearButton />\r
            </Stack>\r
            <Pagination total={95} pageSizes={[10, 20, 50]} label="Orders" />\r
        </Stack>\r
    );\r
}\r
`})),k=[[`Start`,"The initial language comes from the page's `<html lang>` attribute, or from the browser language if it is not set. Set `lang` before creating the first control. `uiLocale.ready` resolves once that language has loaded."],[`Texts`,`Every string a control displays on its own, such as a button name, a message or “No items”, comes from the active language pack. English is used for anything the pack does not include.`],[`Formats`,"Dates, numbers, the first day of the week and the 12 or 24-hour clock follow `uiLocale.locale`. A control's own `locale` prop takes precedence for that control."],[`Direction`,"`uiLocale.dir` is `rtl` for Arabic, Hebrew, Persian, Urdu and similar languages. Controls lay themselves out based on `<html dir>`, which `@motifx-community/i18n` keeps in sync."],[`Nothing follows`,"A language change raises a single event, `onChanged`. Controls redraw in response, and your own strings can do the same. No binding reads `uiLocale`."],[`Plurals`,"A string with a count is an ICU message, such as `{count, plural, one {# record} other {# records}}`. Each pack writes it according to the plural rules of its language."]],A=[[`English`,`Built in. Anything a pack does not include appears in English.`],[`Turkish`,"`uiLocale.use('tr')` loads it on first use as a chunk of the package."],[`@motifx-community/ui/locales/<language>.json`,"The same packs as files, for applications that bundle or serve them separately: `uiLocale.add('tr', pack)`."],[`uiLocale.loader`,"Sets where the kit requests packs it does not have: `(language) => fetch(`/i18n/ui/${language}.json`).then((r) => r.json())`. A language without a pack keeps the English strings."]],j=[[`uiLocale.use(locale)`,"`Promise<void>`","Switches to `locale` (`tr`, `tr-TR`). The pack is loaded first if needed, and then every control redraws. A later call takes precedence over one that is still loading."],[`uiLocale.locale`,"`string`",`The active locale.`],[`uiLocale.dir`,"`'ltr' | 'rtl'`",`The text direction of the active locale.`],[`uiLocale.strings`,"`UiStrings`","The active strings. Assigning a set changes the strings and keeps the locale: `uiLocale.strings = { ...uiLocale.strings, close: 'Shut' }`."],[`uiLocale.text(key, values)`,"`string`","Returns a kit string with its values filled in: `uiLocale.text('gridRecords', { count: 3 })`."],[`uiLocale.add(language, pack)`,"`void`",`Adds the pack for a language, or adds strings to it. The active language shows them immediately.`],[`uiLocale.loader`,"`(language) => Promise<UiPackModule>`",`Sets where packs are loaded from. By default, this is the package.`],[`uiLocale.ready`,"`Promise<void>`",`Resolves once the initial language has loaded.`],[`uiLocale.onChanged`,`event`,"Occurs after the language changes, with `locale` and `previous`."],[`connectI18n(i18n)`,"`() => void`","Keeps the kit language in sync with your application's translations (`@motifx-community/i18n`, or any object with `locale` and `onLocaleChanged`). Returns a function that stops it."]],M=[[`Every text`,"A pack includes every string in `en.json`. A missing string appears in English, and the check reports which one."],[`Only the kit’s texts`,"A key that does not exist in `en.json` is a typo."],[`The same arguments`,"A string uses the same `{values}` as the English string, in ICU format. Plural forms follow the language."],[`The interface`,"`UiStrings` and `en.json` declare the same keys."]];function N(){return o({initializeComponent:e=>{{let t=r(`p`,{initializeComponent:e=>{e.class.add(`lead`);let t=r(u,{text:"`uiLocale` controls the strings that controls display, the locale used for dates and numbers, and the text direction. The kit has one `uiLocale`, and each language pack is loaded on demand.",runover:{},childs:[]});e.controls.add(t)}},1);e.controls.add(t);let n=r(s,{anchor:`import`,title:`Import`,runover:{},childs:[r(l,{code:`
import { uiLocale, connectI18n } from '@motifx-community/ui';
`,runover:{},childs:[]})]});e.controls.add(n);let i=r(s,{anchor:`switch`,title:`Changing the language`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(u,{text:"`uiLocale.use('tr')` loads the Turkish pack the first time it is requested. Every control on the page then redraws its strings and formats. The Language menu in the header of these docs does the same thing.",runover:{},childs:[]});e.controls.add(t)}},1),r(c,{files:O(`Switch.tsx`),runover:{},childs:[r(D,{runover:{},childs:[]})]})]});e.controls.add(i);let a=r(s,{anchor:`rules`,title:`Validation rules`,runover:{},childs:[r(d,{head:[`Rule`,`Details`],rows:k,runover:{},childs:[]})]});e.controls.add(a);let o=r(s,{anchor:`packs`,title:`Language packs`,runover:{},childs:[r(d,{head:[`Pack`,`Source`],rows:A,runover:{},childs:[]}),r(`p`,{initializeComponent:e=>{let t=r(u,{text:"A custom pack is a plain object of kit strings. `uiLocale.add` registers strings for a language, and `use` switches to it. You can start with a few strings. The rest stay in English until the pack includes them.",runover:{},childs:[]});e.controls.add(t)}},1),r(c,{files:O(`OwnPack.tsx`),runover:{},childs:[r(w,{runover:{},childs:[]})]})]});e.controls.add(o);let f=r(s,{anchor:`connect`,title:`Using your application's translations`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(u,{text:"An application translated with `@motifx-community/i18n` already has a locale. `connectI18n(i18n)` makes the kit follow it: when the application switches language, the kit loads its own pack and switches too. Call the function it returns to disconnect.",runover:{},childs:[]});e.controls.add(t)}},1),r(c,{files:O(`Connect.tsx`),runover:{},childs:[r(S,{runover:{},childs:[]})]})]});e.controls.add(f);let p=r(s,{anchor:`own-texts`,title:`Keeping your own strings in sync`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(u,{text:"The kit does not track anything for you. A language change is reported once, through `uiLocale.onChanged`. Update your own strings there, and use `uiLocale.text` to fill in kit strings, including plurals.",runover:{},childs:[]});e.controls.add(t)}},1),r(c,{files:O(`OwnTexts.tsx`),runover:{},childs:[r(E,{runover:{},childs:[]})]})]});e.controls.add(p);let m=r(s,{anchor:`formats`,title:`Formats for a single control`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(u,{text:"Dates and numbers follow the kit locale. A control with its own `locale` uses that locale, regardless of the kit language.",runover:{},childs:[]});e.controls.add(t)}},1),r(c,{files:O(`Formats.tsx`),runover:{},childs:[r(C,{runover:{},childs:[]})]})]});e.controls.add(m);let h=r(s,{anchor:`checking`,title:`Validating a pack`,runover:{},childs:[r(`p`,{initializeComponent:e=>{let t=r(u,{text:"In the repository, `npm run locales` validates every pack the kit ships, and `npm run locales -- path/to/de.json` validates one of your own. The strings are defined in `src/locales/en.json`, and a pack uses the same keys in another language.",runover:{},childs:[]});e.controls.add(t)}},1),r(d,{head:[`Check`,`Meaning`],rows:M,runover:{},childs:[]})]});e.controls.add(h);let g=r(s,{anchor:`api`,title:`API reference`,runover:{},childs:[r(d,{head:[`Member`,`Type`,`Description`],rows:j,runover:{},childs:[]})]});e.controls.add(g)}}})}export{N as default};