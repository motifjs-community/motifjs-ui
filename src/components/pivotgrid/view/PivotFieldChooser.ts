import { Component, untracked, type ComponentBase } from '@motifx/core';
import { rememberFocus } from '../../../core/focus';
import { put } from '../../../core/part-writes';
import type { UiStrings } from '../../../core/ui-strings';
import { HeaderFilter } from '../../../parts/table/HeaderFilter';
import { Button } from '../../button/Button';
import { MxForm } from '../../form/MxForm';
import { ListBox } from '../../listbox/ListBox';
import { PivotArrangement } from '../model/PivotArrangement';
import type { PivotFilterValues } from '../model/PivotFilterValues';
import type { PivotGridArea } from '../pivot-grid-area';
import type { PivotGridField } from '../pivot-grid-field';
import type { PivotGridFieldChooser } from '../pivot-grid-field-chooser';
import { PivotFieldPanel } from './PivotFieldPanel';

/** The values the chooser's header filter lists at once. */
const FILTER_ROWS = 10;

/** What the field chooser asks of the pivot it arranges. */
export interface PivotFieldChooserHost<T> {
  /** The pivot: the window's owner, and where the focus goes back. */
  readonly owner: ComponentBase;
  /** The fields as arranged now. */
  fields(): readonly PivotGridField<T>[];
  /** The area the app gave a field, by its place in `fields`. */
  given(at: number): PivotGridArea | undefined;
  options(): PivotGridFieldChooser;
  /** Takes an arrangement of the fields, place by place, as the user's change. */
  apply(fields: readonly PivotGridField<T>[]): void;
  values(): PivotFilterValues<T>;
  count(n: number): string;
  text(key: keyof UiStrings, values?: Record<string, unknown>): string;
  /** Gives the focus back to the pivot when nothing has it after the window. */
  returnFocus(): void;
}

/** An entry of the list of every field: its place in `fields`, and its title. */
interface Entry {
  value: number;
  text: string;
}

/**
 * The field chooser in a window (the kit's `MxForm`): every field in the kit's `ListBox` with check boxes and a search
 * box, checked while it is in an area, beside or over the four areas of a field panel. It works on a copy of the
 * arrangement: each change goes to the pivot at once, or with OK (`applyChangesMode: 'onDemand'`; Cancel, Escape and
 * the close button leave the pivot as it was). A field checked in takes the area the app gave it, else the data fields
 * when it sums up its rows, else the row fields; unchecked, it leaves every area.
 */
export class PivotFieldChooser<T> {
  window: MxForm | null = null;
  private draft = new PivotArrangement<T>();
  private list: ListBox<Entry, number> | null = null;
  private panel: PivotFieldPanel<T> | null = null;
  private filter: HeaderFilter | null = null;
  private onDemand = false;

  constructor(private readonly host: PivotFieldChooserHost<T>) {}

  get opened(): boolean {
    return !!this.window;
  }

  /** The list of every field while the window is open, for tests and the pivot. */
  get listBox(): ListBox<Entry, number> | null {
    return this.list;
  }

  /** The areas of the open window, for tests and the pivot. */
  get areas(): PivotFieldPanel<T> | null {
    return this.panel;
  }

  open() {
    if (this.window) {
      this.window.activate();
      return;
    }
    const host = this.host;
    const o = host.options();
    this.onDemand = o.applyChangesMode === 'onDemand';
    this.seed();
    const content = new Component<HTMLDivElement>('div');
    content.class.add('mx-pivot-grid__chooser');
    put(content, 'data-layout', o.layout === 'stacked' ? 'stacked' : 'side');
    const listPart = new Component<HTMLDivElement>('div');
    listPart.class.add('mx-pivot-grid__chooser-list');
    const areasPart = new Component<HTMLDivElement>('div');
    areasPart.class.add('mx-pivot-grid__chooser-areas');
    content.controls.add(listPart, areasPart);
    const list = new ListBox<Entry, number>({
      label: host.text('pivotAllFields'),
      selectionMode: 'multiple',
      showCheckBoxes: true,
      searchEnabled: o.allowSearch !== false,
      textField: 'text',
      valueField: 'value',
      items: this.entries(),
      value: this.checked(),
      onValueChanged: (e) => {
        if (e.byUser) untracked(() => this.check(Array.isArray(e.value) ? (e.value as number[]) : []));
      },
    });
    listPart.controls.add(list);
    this.filter = new HeaderFilter(
      {
        title: (id) => this.title(Number(id)),
        text: (key, values) => host.text(key, values),
        count: (n) => host.count(n),
        rows: () => FILTER_ROWS,
        kept: (id) => ({ values: this.draft.fields[Number(id)]?.filterValues, filterType: this.draft.fields[Number(id)]?.filterType }),
        clearValues: (id) => this.changed(this.draft.change(Number(id), { filterValues: undefined, filterType: undefined })),
        setValues: (id, values, filterType) => this.changed(this.draft.change(Number(id), { filterValues: [...values], filterType })),
        kind: (id) => host.values().kind(this.draft.fields[Number(id)]),
        searchable: () => true,
        list: (id) => host.values().list(this.draft.fields[Number(id)]),
        tree: (id, signal) => host.values().tree(this.draft.fields[Number(id)], signal),
      },
      areasPart,
      'mx-pivot-grid',
    );
    this.panel = new PivotFieldPanel<T>(areasPart, {
      fields: () => this.draft.fields,
      panel: () => ({ visible: true }),
      move: (at, area, place) => this.changed(this.draft.move(at, area, place)),
      sort: (at, order) => this.changed(this.draft.change(at, { sortOrder: order })),
      filter: (at, anchor) => this.filter?.open(String(at), anchor, anchor),
      text: (key, values) => host.text(key, values),
    });
    this.panel.draw();
    let footer: Component<HTMLDivElement> | undefined;
    let cancel: Button | undefined;
    if (this.onDemand) {
      const ok = new Button({ tone: 'accent', text: host.text('ok') });
      cancel = new Button({ text: host.text('cancel') });
      ok.class.add('mx-pivot-grid__apply');
      cancel.class.add('mx-pivot-grid__dismiss');
      ok.motif.on('click', () => untracked(() => this.close(true)));
      cancel.motif.on('click', () => untracked(() => this.close(false)));
      footer = new Component<HTMLDivElement>('div');
      footer.class.add('mx-pivot-grid__chooser-bar');
      footer.controls.add(ok, cancel);
    }
    const size = (v: number | string | undefined, fallback: string) => (typeof v === 'number' ? `${v}px` : (v ?? fallback));
    const win = new MxForm({ content, footer, cancelButton: cancel });
    win.class.add('mx-pivot-grid__chooser-window');
    win.title = o.title ?? host.text('pivotFieldChooser');
    win.width = size(o.width, 'var(--_pivotgrid-chooser-width)');
    win.height = size(o.height, '');
    win.onShown(() => list.focus());
    // Closed some other way (the close button, Escape, the pivot going away): as Cancel.
    win.onClosing(() => {
      if (this.window === win) this.close(false, true);
    });
    this.window = win;
    this.list = list;
    void win.showDialog(host.owner);
  }

  /** Closes the window; in `onDemand` mode `apply` gives the pivot the arrangement made in it. */
  close(apply: boolean, closing = false) {
    const win = this.window;
    if (!win) return;
    if (apply && this.onDemand) this.host.apply(this.draft.fields);
    this.filter?.close();
    this.window = null;
    this.list = null;
    this.panel?.dispose();
    this.panel = null;
    this.filter = null;
    if (!closing) win.close(apply ? 'ok' : 'cancel');
    // Nothing has focus after the window: it goes back to the pivot.
    queueMicrotask(() => {
      if (!rememberFocus()) this.host.returnFocus();
    });
  }

  /** The pivot's fields changed from outside while the window is open: it starts again from them. */
  refresh() {
    if (!this.window) return;
    this.seed();
    this.redraw();
  }

  /** The copy the window works on, from the pivot's fields as arranged now. */
  private seed() {
    this.draft = new PivotArrangement<T>();
    this.draft.use(this.host.fields());
  }

  /** A change to the copy: at once to the pivot, which the copy then starts again from, or kept for OK. */
  private changed(any: boolean) {
    if (!any) return;
    if (!this.onDemand) {
      this.host.apply(this.draft.fields);
      this.seed();
    }
    this.redraw();
  }

  private redraw() {
    this.panel?.draw();
    const list = this.list;
    if (!list) return;
    // The entries again only when they are others: a list given anew starts its search and its scroll again.
    const entries = this.entries();
    if (JSON.stringify(entries) !== JSON.stringify(list.items)) list.items = entries;
    list.value = this.checked();
  }

  private title(at: number): string {
    const f = this.draft.fields[at];
    return f?.title ?? f?.field ?? '';
  }

  /** Every field that takes part, in the order of `fields`. */
  private entries(): Entry[] {
    return this.draft.fields.flatMap((f, at) => (f.visible === false ? [] : [{ value: at, text: this.title(at) }]));
  }

  /** The fields in an area. */
  private checked(): number[] {
    return this.draft.fields.flatMap((f, at) => (f.area !== undefined && f.visible !== false ? [at] : []));
  }

  /** The list's check boxes changed: a field checked goes into its area, last; one unchecked leaves every area. */
  private check(now: readonly number[]) {
    const was = new Set(this.checked());
    const kept = new Set(now);
    let any = false;
    for (const at of now) {
      if (was.has(at)) continue;
      const field = this.draft.fields[at];
      const area: PivotGridArea = this.host.given(at) ?? (field.summaryType || field.calculateCustomSummary ? 'data' : 'row');
      any = this.draft.move(at, area, Infinity) || any;
    }
    for (const at of was) if (!kept.has(at)) any = this.draft.move(at, undefined, 0) || any;
    this.changed(any);
  }
}
