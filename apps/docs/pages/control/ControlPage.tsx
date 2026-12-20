import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import AddProgrammatically from './examples/AddProgrammatically';
import EnabledPanel from './examples/EnabledPanel';
import FlushContainers from './examples/FlushContainers';
import FlushPicker from './examples/FlushPicker';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const PROPS = [
  ['text', '`Bind<string>`', "`''`", 'The text of the control. Where it appears depends on the control, for example a button\'s caption or a form\'s title.'],
  ['enabled', '`Bind<boolean>`', '`true`', '`false` disables the control and everything inside it. See "Enabled".'],
  ['disabled', '`Bind<boolean>`', '`false`', 'The HTML-style inverse of `enabled`, provided for familiarity: `disabled={() => state.busy}`. It is ignored when `enabled` is set.'],
  ['visible', '`Bind<boolean>`', '`true`', '`false` hides the control with the core `hide()` method. `true` shows it again with `show()`.'],
  ['tabStop', '`Bind<boolean>`', '`true`', '`false` removes the control from the Tab order. A click or `focus()` still gives it focus.'],
  ['tabIndex', '`Bind<number>`', '`0`', 'The order among controls in the same container. Tab visits them in ascending order, and ties follow document order. Leave it unset where you can, because document order is also the reading order for screen readers. See Keyboard and focus.'],
  ['flush', '`Bind<boolean>`', '`false`', '`true`: what holds the control is its frame, so it draws none of its own; a container that knows its edges sets it on them, over its padding. See "Content on the edges".'],
];

const PROPERTIES = [
  ['text', '`string`', 'read/write, reactive', 'Set programmatically with a value or a function, the same as the prop (see "How a property gets its value").'],
  ['enabled', '`boolean`', 'read/write, reactive', 'The control\'s own value, as set or bound. This matches the HTML `disabled` attribute.'],
  ['isEnabled', '`boolean`', 'read-only, reactive', 'Indicates whether the control can be used now, meaning that it and all its ancestors are enabled. This matches CSS `:enabled`. Windows shown inside it do not inherit the state.'],
  ['visible', '`boolean`', 'read/write, reactive', 'The control\'s own value. A hidden parent does not change it.'],
  ['disabled', '`boolean`', 'read/write, reactive', '`!enabled`.'],
  ['tabIndex', '`number`', 'read/write, reactive', 'The position in its container\'s Tab order.'],
  ['tabStop', '`boolean`', 'read/write, reactive', 'Writes `tabindex="-1"` on the focus element while `false`, and restores the element\'s own `tabindex` afterward.'],
  ['flush', '`boolean`', 'read/write, reactive', 'Writes `data-flush` on the control while `true`. The control gives up its own frame; the container it stands in lays it out.'],
  ['parentControl', '`Control | null`', 'read-only', 'The nearest ancestor that is a `Control`, without crossing a window.'],
  ['canFocus', '`boolean`', 'read-only', 'Indicates that the control is enabled, on the page and focusable right now.'],
  ['focused', '`boolean`', 'read-only', 'Indicates that the focus element has focus. This is a DOM query and is not reactive.'],
  ['focusWithin', '`boolean`', 'read-only', 'Indicates that focus is on the control or inside it. This is a DOM query and is not reactive.'],
];

const METHODS = [
  ['focus()', '`boolean`', 'Sets focus on the control. Returns `false` if it cannot receive focus (`canFocus`).'],
  ['onAccessKey()', '`boolean`', 'Defines what the access key does (`&Save` → Alt+S, or Control+Option+S on Apple platforms). By default it sets focus, and a button also clicks. Override it in your own control.'],
  ['addShortcut(chord, handler, options?)', '`() => void`', 'A shortcut that is active while focus is inside this control and is removed when the control is disposed. See Keyboard and focus.'],
];

const CONTAINER = [
  ['activeControl', '`Control | null`', 'read/write, reactive', 'The child control that has focus, or last had it. It works like `document.activeElement` does for the page, and a nested container counts as one control. Setting it moves focus to that control.'],
  ['restoreFocus()', '`boolean`', 'method', 'Returns focus to where it was the last time the container was active. If that is not possible, it moves to the active control, and then to the first control in Tab order.'],
  ['cyclesTab', '`boolean`', 'protected getter', '`true` keeps Tab inside the container. The default is `false`, and a modal window returns `true`.'],
];

const PROTECTED = [
  ['static elementTag', 'The root element. It is a `div` unless the subclass specifies another element (`button` for a button).'],
  ['focusPart', 'Getter for the part that receives focus, as a component. It is the control itself by default, or `null` when the control takes no focus. Composite controls override it, and a child control given here answers `focus`, `canFocus` and `focused`. It runs from the constructor, so derive it from parts created on demand.'],
  ['observeProperty(name, apply)', 'Renders a property without an effect. `apply` runs immediately and on every change, whether the change comes from a getter prop or from code.'],
  ['getProperty(name) / setProperty(name, value)', 'The storage behind the shared properties, available for your own: a tracked read, and a programmatic set that replaces any bound getter.'],
  ['bindProperty(name, prop)', 'Binds one of your own props. A getter is read immediately and tracked by a binding on the control, so `reState()` reads it again. A value is stored once. Call it from your constructor.'],
  ['applyProperty(name, value) / peekProperty(name)', 'Renders your own properties without an effect. Override `applyProperty` and call `super`, and read the current value without tracking through `peekProperty`. This method can run from the constructor, so touch only `this.element`.'],
  ['setAccessKey(key)', 'Declares the access key parsed from `&Text` (`parseAccessKey`). It is written to `aria-keyshortcuts` as `Alt+K`, which is how Alt+K finds the control.'],
  ['isEnabledChanged(enabled)', 'Called when `isEnabled` changes, by the control\'s own `enabled` or by that of a control it stands in. Override it for what the kit cannot disable itself, such as a part another library draws. It can run from the constructor.'],
];

const LOOK = [
  ['onLookChange(component, heard)', '`() => void`', 'Calls `heard` after the design language, the theme, the density or the reading direction changes anywhere on the page, and when fonts finish loading. Returns the function that stops it.'],
  ['measure(owner, read, write)', '`() => void`', 'Runs `read` at the next frame of the owner\'s window, together with every other read, then passes its result to `write` after all of them. Nothing runs for an owner disposed by then. Returns the function that takes it back.'],
  ['styleOf(component, names)', '`Record<string, string>`', 'The computed values of the component\'s element by their CSS names, custom properties included, trimmed. A name with no value gives an empty string.'],
];

const DISABLED = [
  ['Native controls', '`button`, `input`, `select`, `textarea`, `fieldset`, `optgroup` and `option` receive `disabled`, so the browser blocks them and announces the state.'],
  ['Other focusable elements', 'Links, `[tabindex]`, `contenteditable`, `summary` and `iframe` receive `tabindex="-1"` and `aria-disabled="true"`.'],
  ['Pointer input', '`pointerdown`, `mousedown`, `click`, `dblclick`, `auxclick` and `contextmenu` events are suppressed inside the disabled control before they reach any handler.'],
  ['The control itself', 'The control receives `data-disabled` for styling.'],
  ['Windows inside', 'A `<dialog>` window opened inside a disabled control is not disabled. Owned windows remain usable.'],
];

const FLUSH = [
  ['Card', 'A control in the content sits on the card\'s edges, at the top when the card has no header and at the bottom when it has no footer. The card clips it to its corners. See [Card](/card#flush).'],
  ['Panel', 'A child sits on the panel\'s padding. A panel with a frame (`outline`, `card`) keeps its frame, and the child takes the corners inside it.'],
  ['GroupBox', 'A child sits on the group\'s padding, under the legend when there is one.'],
  ['MxForm', 'A control in the content of a window or a dialog sits on the window\'s edges, under the title bar and over the buttons row. The window clips it.'],
  ['Stack, DockPanel', 'A child of a `Stack` sits on the sides it reaches: in a column both sides, in a row the top and the bottom, the first and the last child their ends too. A child of a `DockPanel` sits on the edges it is docked to. A `Stack` that wraps, or has `align="control"`, leaves the child in its place.'],
  ['Tabs', 'A control in a tab sits on the edges of its panel, right under the tabs. The panel\'s `padding` still holds for what stands beside it.'],
  ['Accordion', 'A control in an item sits on the edges of the section, under the header.'],
  ['Popover, Drawer, BottomSheet', 'A control in the content sits on the edges of the layer, under its title when there is one. The layer clips it to its corners.'],
  ['DataGrid, TileView, Timeline', 'A control in the details of a row sits on the edges of the details, one in a tile on the edges of the tile, and one in the content of an event on the sides and the bottom of its card.'],
  ['TabDocumentManager, Splitter, SplitContainer, MultiView, Wizard, ScrollView', 'The panel of a document, a pane, a view or a page has no padding of its own, so a control with `flush` only drops its frame there. When the content is a `Stack` with `padding`, the control sits on the edges of the stack.'],
];

const COST = [
  ['A property nobody set, bound or read', 'No cost: no storage, no DOM write and no binding.'],
  ['A plain value (`enabled={false}`, `new Badge({ text })`)', 'Stored and written to the DOM once.'],
  ['A getter (`enabled={() => !state.busy}`)', 'One binding for the property, stopped when the control is disposed or another value or function is set.'],
  ['Reading a property', 'A small change counter, created the first time the property is read.'],
  ['Setting programmatically', 'A direct DOM write. Readers are notified through the counter.'],
  ['`enabled = false`', 'One pass over the control\'s subtree, plus one shared observer while anything is disabled. The observer is removed when nothing is disabled.'],
];

export default function ControlPage() {
  return (
    <>
      <p class="lead">
        <Rich text="`Control` is the base class of every control in the package. It provides the same `text`, `enabled`, `visible` and `tabStop` properties and the same focus methods, whether a control is declared in JSX and bound to state or created with `new` and changed programmatically." />
      </p>

      <Section anchor="import" title="Import">
        <Code
          code={`
import { Control, type ControlProps } from '@motifx-community/ui';
`}
        />
        <p>
          <Rich text="Every component in the package ([Button](/button), …) derives from it. Derive from it for your own controls as well." />
        </p>
      </Section>

      <Section anchor="ways" title="Declarative and programmatic">
        <p>
          <Rich text="Both approaches are fully supported, so the choice is up to you." />
        </p>
        <Code
          code={`
// JSX, bound to state
<Badge text="Unread" enabled={() => !this.state.busy} />

// code: create, add anywhere, change later
const unread = new Badge({ text: 'Unread' });
this.toolbar.controls.add(unread);
unread.enabled = false;
unread.text = 'Unread mail';
unread.text = () => \`Unread (\${this.mail.count})\`; // a function is followed
`}
        />
        <p>
          <Rich text="`Badge` is the control built in [Writing a control](#own)." />
        </p>
        <Example files={code('AddProgrammatically.tsx')}>
          <AddProgrammatically />
        </Example>
      </Section>

      <Section anchor="rules" title="How a property gets its value">
        <ul class="docs-list">
          <li>
            <Rich text="A prop accepts a value or a function. A function that reads a reactive object (`enabled={() => !state.busy}`) keeps the property in sync with that object. This is how MotifJS keeps a prop live." />
          </li>
          <li>
            <Rich text="The control uses your data exactly as you provide it. It never makes the data reactive, and it never copies or modifies it. With plain data, the function is read again when you call `reState()` on the control or on one of its ancestors, so you decide which kind of data to use." />
          </li>
          <li>
            <Rich text="With `x-model`, the model always reflects the state of the control. Changes made by the user, by your code (`ctrl.value = …`, `select()`, `show()`) or by a rule you set (`decimals`, a mask, `min` / `max`) are all written back to the model." />
          </li>
          <li>
            <Rich text="Setting a property programmatically works the same way. A function (`ctrl.enabled = () => !state.busy`) replaces the existing binding and is tracked. A value (`ctrl.enabled = false`) removes the binding, and your code owns the property from then on." />
          </li>
          <li>
            <Rich text="Every property is reactive when read. `{() => ctrl.text}` in JSX or a `bindings.watch` tracks it no matter how it changes." />
          </li>
          <li>
            <Rich text="`x-wait` and `x-display` remain one-way: they show and hide the element based on state, and nothing is written back. If state must change when the control is removed, do it in `onDisposed`." />
          </li>
        </ul>
      </Section>

      <Section anchor="enabled" title="Enabled">
        <p>
          <Rich text="Disabling a control disables everything inside it, including child controls and plain elements, just as a disabled `<fieldset>` does for form fields. Enabling it restores every element to its previous state. An element that was disabled on its own stays disabled, and content added while the control is disabled is disabled too. Any change the application makes in the meantime, such as a bound `disabled`, is what gets restored. Disabled containers can be nested: an element stays disabled as long as any container, or its own value, says so." />
        </p>
        <ApiTable head={['Item', 'Result']} rows={DISABLED} />
        <p>
          <Rich text="If focus was inside the control, it moves to the next usable element in the same window, or to the previous one, instead of falling to `<body>`." />
        </p>
        <Example files={code('EnabledPanel.tsx')} stack>
          <EnabledPanel />
        </Example>
      </Section>

      <Section anchor="visible" title="Visible and TabStop">
        <p>
          <Rich text="`visible` uses the core `hide()` and `show()` methods. A hidden control leaves the page and later returns to the same place with its state intact. If focus was inside, it moves elsewhere first. `tabStop = false` only removes the control from the Tab sequence." />
        </p>
      </Section>

      <Section anchor="flush" title="Content on the edges">
        <p>
          <Rich text="`flush` sets a control on the edges of the container it stands in, over the container's padding: on the sides, at the top when it comes first and at the bottom when it comes last. Its own frame and corners give way to the container's, so a list or a grid in a card has no second border." />
        </p>
        <ApiTable head={['Container', 'Result']} rows={FLUSH} />
        <Example files={code('FlushContainers.tsx')} stack>
          <FlushContainers />
        </Example>
        <p>
          <Rich text="Only a direct child of the container reaches its edges. One inside a `Stack` in a tab stays in the stack, so give the stack `flush` as well. In the cells of a `Grid` or a `FormLayout`, and inside any other element, the control keeps its place and only drops its frame. A `ListBox` draws no frame, fill or shadow of its own and keeps no room for one, neither in its border nor in its padding, so its search box and rows line up with what stands beside it (on a container's edges it keeps its padding from the container's frame); a `DataGrid`, `PivotGrid`, `Scheduler`, `Diagram`, `DiagramMap`, `Panel` or `Card` drops its border, corners and shadow. A picker in a `Popover`, for example, holds its list and its buttons in a `Stack` and gives the list `flush`: the popover is the only frame, and the list lines up with the buttons under it. A container inside the container keeps its own padding: only its own children with `flush` sit on its edges." />
        </p>
        <Example files={code('FlushPicker.tsx')}>
          <FlushPicker />
        </Example>
      </Section>

      <Section anchor="focus" title="Focus">
        <Code
          code={`
if (!nameBox.focus()) saveButton.focus();
nameBox.canFocus;      // enabled, on the page, focusable
panel.focusWithin;   // focus is somewhere inside
`}
        />
        <p>
          <Rich text="A control never causes focus to fall to `<body>`. Disabling, hiding, removing or disposing the focused part moves focus to the next usable element. Focus rings appear only during keyboard use (`:focus-visible`). For Tab order, access keys and shortcuts, see [Keyboard and focus](/keyboard)." />
        </p>
      </Section>

      <Section anchor="container" title="FocusContainer">
        <p>
          <Rich text="A control that tracks which of its children is active and acts as a scope for Tab. The package's windows, tab pages and document views use it. The outermost container of a page or window also applies the `tabIndex` order (see [Keyboard and focus](/keyboard))." />
        </p>
        <Code
          code={`
class CustomerEditor extends FocusContainer<HTMLDivElement> { … }

editor.activeControl;           // the control holding focus inside, reactive
editor.activeControl = nameBox; // focuses it
editor.restoreFocus();          // back to where focus was when it was last active
`}
        />
        <ApiTable head={['Member', 'Type', 'Type', 'Description']} rows={CONTAINER} />
      </Section>

      <Section anchor="own" title="Writing a control">
        <p>
          <Rich text="Derive from `Control`, set the root element, and render `text` and your own properties with `observeProperty`. No effect is created, and the callback runs on every change." />
        </p>
        <Code
          code={`
interface BadgeProps extends ControlProps {
  count?: Bind<number>;
}

class Badge extends Control<HTMLSpanElement, BadgeProps> {
  static override elementTag = 'span';

  constructor(props?: IBaseProp<BadgeProps>) {
    super(props);
    if (this.props.count !== undefined) this.bindProperty('count', this.props.count);
  }

  get count(): number { return this.getProperty<number>('count') ?? 0; }
  set count(value: number) { this.setProperty('count', value); }

  override onConfigured() {
    this.class.add('my-badge');
    this.observeProperty<string>('text', (t) => this.element.setAttribute('aria-label', t));
    this.observeProperty<number>('count', (n) => (this.element.textContent = String(n ?? 0)));
  }
}
`}
        />
        <ApiTable head={['Member', 'Description']} rows={PROTECTED} />
      </Section>

      <Section anchor="look" title="Drawing from the look">
        <p>
          <Rich text="A control that paints with a value of the look (a canvas, a part another library draws) reads that value from its own element and reads it again when the look changes. `onLookChange` reports the change, `measure` runs the read with the other reads of the frame and the write after them, and `styleOf` gives the computed values." />
        </p>
        <Code
          code={`
import { Control, measure, onLookChange, styleOf } from '@motifx-community/ui';

class Sparkline extends Control<HTMLCanvasElement> {
  static override elementTag = 'canvas';

  override onMounted() {
    this.motif.setDisposable(onLookChange(this, () => measure(this, this.readInk, this.paint)));
    measure(this, this.readInk, this.paint);
  }

  readInk = () => styleOf(this, ['color']).color;
  paint = (ink: string) => { /* draw with the color */ };
}
`}
        />
        <ApiTable head={['Function', 'Returns', 'Description']} rows={LOOK} />
      </Section>

      <Section anchor="cost" title="Performance">
        <p>
          <Rich text="The base class adds no per-control listeners, and you pay only for what you use." />
        </p>
        <ApiTable head={['Case', 'Cost']} rows={COST} />
      </Section>

      <Section anchor="api" title="API reference">
        <h3>
          <Rich text="Props" />
        </h3>
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
        <h3>
          <Rich text="Properties" />
        </h3>
        <ApiTable head={['Property', 'Type', 'Access', 'Description']} rows={PROPERTIES} />
        <h3>
          <Rich text="Methods" />
        </h3>
        <ApiTable head={['Method', 'Returns', 'Description']} rows={METHODS} />
      </Section>

      <Section anchor="not-yet" title="Not yet available">
        <ul class="docs-list">
          <li>
            <Rich text="Arrow key navigation inside composite controls (one Tab stop with arrow keys inside) arrives with the first composite control." />
          </li>
        </ul>
      </Section>
    </>
  );
}
