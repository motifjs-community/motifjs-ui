/** The small dialogs of an `HtmlEditor`: a link, an image, a table's size, a color. Each opens in a `Popup` by the toolbar. */
import type { ComponentBase } from '@motifx/core';
import { loose, part, removePart } from '../../core/draw-parts';
import { callNow, put } from '../../core/part-writes';
import { uiLocale } from '../../core/ui-locale';
import { Popup } from '../../parts/popup/Popup';
import { Button } from '../button/Button';
import type { ButtonTone } from '../button/button-tone';
import { CheckBox } from '../checkbox/CheckBox';
import { ColorPicker } from '../colorpicker/ColorPicker';
import { safeHref } from '../markdown/safe-href';
import { NumberBox } from '../numberbox/NumberBox';
import { TextBox } from '../textbox/TextBox';
import type { Link } from './model/doc';

/** What the dialogs need of the editor. */
export interface DialogHost {
  /** The component holding the popups. */
  readonly owner: ComponentBase;
  /** What a popup opens next to. */
  readonly anchor: ComponentBase;
  /** Where focus goes back to when a popup closes. */
  readonly returnFocus: ComponentBase;
  /** Whether an image may be a `data:` address. */
  dataImages(): boolean;
  /** The app's upload of an image file, if it gave one. */
  upload(): ((file: File) => Promise<string>) | null;
}

/** An image as the image dialog edits it. */
export interface ImageChoice {
  readonly src: string;
  readonly alt: string;
  readonly width?: number;
}

const DATA_IMAGE = /^data:image\/(png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=\s]+$/i;

/** An image address the editor keeps: one `safeHref` accepts, or a data image when they are allowed. */
export function imageAddress(value: string, dataImages: boolean): string | null {
  const text = value.trim();
  if (dataImages && DATA_IMAGE.test(text)) return text;
  return safeHref(text);
}

/** A file read as a `data:` address. */
export function fileAddress(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export class EditorDialogs {
  private popup: Popup | null = null;

  constructor(private readonly host: DialogHost) {}

  /** Whether a dialog is open. */
  get isOpen(): boolean {
    return !!this.popup?.isOpen;
  }

  /** Closes the open dialog. */
  close(): void {
    this.popup?.close();
  }

  /** The link dialog: the address, the text of a new link, a new tab; `done` gets the link, or `null` to take it off. */
  link(current: Link | null, needsText: boolean, done: (link: Link | null, text: string) => void): void {
    const s = uiLocale.strings;
    this.open(s.htmlEditorLink, (body, close) => {
      const address = new TextBox({ label: s.htmlEditorLinkAddress, value: current?.href ?? '', type: 'url', spellcheck: false });
      const label = needsText ? new TextBox({ label: s.htmlEditorLinkText }) : null;
      const newTab = new CheckBox({ label: s.htmlEditorLinkNewTab, value: !!current?.newTab });
      body.controls.add(address, ...(label ? [label] : []), newTab);
      const apply = (): void => {
        const href = safeHref(String(address.value ?? '').trim());
        if (!href) {
          address.error = s.htmlEditorBadAddress;
          address.focus();
          return;
        }
        close();
        done({ href, ...(newTab.value ? { newTab: true as const } : {}) }, String(label?.value ?? ''));
      };
      this.buttons(body, apply, close, current ? { text: s.htmlEditorLinkRemove, click: () => (close(), done(null, '')) } : null, s.htmlEditorApply);
      return { first: address, apply };
    });
  }

  /** The image dialog: its address (or a file), its alternative text and its width. */
  image(current: ImageChoice | null, done: (image: ImageChoice) => void): void {
    const s = uiLocale.strings;
    this.open(s.htmlEditorImage, (body, close) => {
      const address = new TextBox({ label: s.htmlEditorImageAddress, value: current?.src ?? '', spellcheck: false });
      const alt = new TextBox({ label: s.htmlEditorImageAlt, value: current?.alt ?? '' });
      const width = new NumberBox({ label: s.htmlEditorImageWidth, value: current?.width ?? null, min: 1, decimals: 0, allowEmpty: true });
      const picker = loose<HTMLInputElement>('input', 'mx-html-editor__file');
      picker.attr.add({ type: 'file', accept: 'image/*', hidden: '', tabindex: '-1', 'aria-hidden': 'true' });
      picker.motif.on('change', (_, e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) void this.fileToAddress(file).then((url) => url && (address.value = url));
      });
      const choose = new Button({ text: s.htmlEditorImageFile, variant: 'outline', onclick: () => callNow(picker, 'click') });
      body.controls.add(address, choose, picker, alt, width);
      const apply = (): void => {
        const src = imageAddress(String(address.value ?? ''), this.host.dataImages());
        if (!src) {
          address.error = s.htmlEditorBadAddress;
          address.focus();
          return;
        }
        const w = Number(width.value);
        close();
        done({ src, alt: String(alt.value ?? ''), ...(w > 0 ? { width: Math.round(w) } : {}) });
      };
      this.buttons(body, apply, close, null, current ? s.htmlEditorApply : s.htmlEditorInsert);
      return { first: address, apply };
    });
  }

  /** The table dialog: rows, columns and a header row. */
  table(done: (rows: number, columns: number, headerRow: boolean) => void): void {
    const s = uiLocale.strings;
    this.open(s.htmlEditorInsertTable, (body, close) => {
      const rows = new NumberBox({ label: s.htmlEditorTableRows, value: 3, min: 1, max: 50, decimals: 0 });
      const columns = new NumberBox({ label: s.htmlEditorTableColumns, value: 3, min: 1, max: 20, decimals: 0 });
      const header = new CheckBox({ label: s.htmlEditorHeaderRow, value: true });
      body.controls.add(rows, columns, header);
      const apply = (): void => {
        close();
        done(Math.max(1, Number(rows.value) || 1), Math.max(1, Number(columns.value) || 1), !!header.value);
      };
      this.buttons(body, apply, close, null, s.htmlEditorInsert);
      return { first: rows, apply };
    });
  }

  /**
   * The color dialog: the editor's colors, each chosen with one press; any other color with the picker and Apply; and
   * a button that takes the color off. `done` gets the color as the picker writes it, or `null` to take it off.
   */
  color(label: string, current: string | null, palette: readonly string[], noneText: string, done: (color: string | null) => void): void {
    const s = uiLocale.strings;
    this.open(label, (body, close) => {
      // A color that lets what is under it through keeps doing so: the picker shows its opacity then.
      const picker = new ColorPicker({ value: current, palette: [...palette], alpha: current?.length === 9 });
      picker.onPresetSelected((e) => {
        if (!e.value) return;
        close();
        done(e.value);
      });
      body.controls.add(picker);
      const apply = (): void => {
        const value = picker.value;
        close();
        if (value) done(value);
      };
      this.buttons(body, apply, close, { text: noneText, tone: 'standard', click: () => (close(), done(null)) }, s.htmlEditorApply);
      // Enter in the picker is the picker's own: a color typed is taken, a color pressed is chosen.
      return { first: picker, apply, own: picker };
    });
  }

  /** A picked or pasted image file as an address: the app's upload, else a `data:` address when they are allowed. */
  async fileToAddress(file: File): Promise<string | null> {
    if (!file.type.startsWith('image/')) return null;
    const upload = this.host.upload();
    if (upload) return upload(file);
    return this.host.dataImages() ? fileAddress(file) : null;
  }

  private buttons(body: ComponentBase, apply: () => void, close: () => void, extra: { text: string; tone?: ButtonTone; click: () => void } | null, applyText: string): void {
    const row = part(body, 'div', 'mx-html-editor__actions');
    const s = uiLocale.strings;
    if (extra) row.controls.add(new Button({ text: extra.text, variant: 'ghost', tone: extra.tone ?? 'danger', onclick: extra.click }));
    row.controls.add(new Button({ text: s.cancel, variant: 'ghost', onclick: close }), new Button({ text: applyText, variant: 'solid', onclick: apply }));
    this.actions = row;
  }

  /** The row of the open dialog's buttons: Enter there is the button's own. */
  private actions: ComponentBase | null = null;

  private open(label: string, build: (body: ComponentBase, close: () => void) => { first: { focus(): void }; apply: () => void; own?: ComponentBase }): void {
    this.close();
    const popup = new Popup();
    popup.matchWidth = false;
    popup.class.add('mx-html-editor__dialog');
    popup.attr.add({ role: 'dialog' });
    put(popup, 'aria-label', label);
    this.host.owner.controls.add(popup);
    this.popup = popup;
    const body = part(popup, 'div', 'mx-html-editor__form');
    const { first, apply, own } = build(body, () => popup.close());
    // Enter in a box applies the dialog; a button keeps its own Enter, and so does a part that has keys of its own.
    body.motif.on('keydown', (_, e) => {
      if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing || this.actions?.motif.isEventFrom(e) || own?.motif.isEventFrom(e)) return;
      e.preventDefault();
      apply();
    });
    popup.onClosed(() => {
      if (this.popup === popup) this.popup = null;
      queueMicrotask(() => removePart(popup));
    });
    popup.open(this.host.anchor, { returnFocus: this.host.returnFocus });
    first.focus();
  }
}
