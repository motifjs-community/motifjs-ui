import { Component, effect, reactive } from '@motifx/core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { whenMeasured } from '../../core/measure';
import { uiLocale } from '../../core/ui-locale';
import { windowStack } from '../../core/window-stack';
import { Button } from '../button/Button';
import { Popover } from '../popover/Popover';
import { TextBox } from '../textbox/TextBox';
import { confirm } from './confirm';
import { messageBox } from './message-box';
import { MxForm } from './MxForm';

beforeAll(() => {
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & Record<string, unknown>;
  proto.show = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

let hosts: Component[] = [];

afterEach(async () => {
  await uiLocale.use('en');
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  while (windowStack.top()) windowStack.remove(windowStack.top()!);
  document.body.innerHTML = '';
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

async function settle() {
  for (let i = 0; i < 5; i++) await tick();
  await new Promise((r) => setTimeout(r, 0));
  // A form is shown, and closed where the browser fired no close event, in its window's next measuring round.
  const inPage = hosts[hosts.length - 1];
  if (inPage && !inPage.isDisposed) await whenMeasured(inPage);
  for (let i = 0; i < 5; i++) await tick();
}

function press(key: string, init: KeyboardEventInit = {}, target = document.activeElement as HTMLElement) {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(e);
  return e.defaultPrevented;
}

/** A form open from the start opens once it is in the document (`onMounted`, a later task): wait for that, not for a number of ticks. */
const opened = (form: MxForm) => vi.waitFor(() => expect(form.isOpen).toBe(true));

const tools = (f: MxForm) => Array.from(f.element.querySelectorAll<HTMLButtonElement>('.mx-form__tools button'));
const closeButton = (f: MxForm) => f.element.querySelector<HTMLButtonElement>('.mx-form__close')!;
const content = (f: MxForm) => f.element.querySelector<HTMLElement>('.mx-form__content')!;

describe('MxForm', () => {
  it('shows modeless programmatically, in its host, named by its title', async () => {
    const host = page();
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const log: string[] = [];
    const form = new MxForm({ title: '&Settings', content: new TextBox({ label: 'Name' }) });
    form.onLoaded(() => log.push('load'));
    form.onShown(() => log.push('shown'));
    form.show(host);
    await settle();
    expect(form.parent).toBe(host);
    expect(form.element.tagName).toBe('DIALOG');
    expect(form.element.hasAttribute('open')).toBe(true);
    expect(form.element.getAttribute('role')).toBe('dialog');
    expect(form.element.hasAttribute('aria-modal')).toBe(false);
    const title = form.element.querySelector('.mx-form__title')!;
    expect(title.textContent).toBe('Settings');
    expect(form.element.getAttribute('aria-labelledby')).toBe(title.id);
    expect(form.isOpen && !form.isModal && form.isActive).toBe(true);
    expect(windowStack.top()?.part).toBe(form);
    expect(windowStack.top()?.modal).toBe(false);
    expect(log).toEqual(['load', 'shown']);
    expect(document.activeElement).toBe(content(form).querySelector('input'));
  });

  it('shows modal with showDialog, resolves with the result, disposes itself and gives focus back', async () => {
    const host = page();
    const opener = new Button({ text: 'Open' });
    host.controls.add(opener);
    opener.focus();
    const closing = vi.fn();
    const closed = vi.fn();
    const form = new MxForm({ title: 'Delete', onClosing: closing, onClosed: closed });
    const done = form.showDialog(host);
    await settle();
    expect(form.element.getAttribute('aria-modal')).toBe('true');
    expect(form.element.hasAttribute('data-modal')).toBe(true);
    expect(windowStack.top()?.modal).toBe(true);
    expect(form.close('ok')).toBe(true);
    expect(await done).toBe('ok');
    expect(closing.mock.calls[0][0]).toMatchObject({ result: 'ok', reason: 'code' });
    expect(closed.mock.calls[0][0]).toMatchObject({ result: 'ok', reason: 'code' });
    await settle();
    expect(form.isDisposed).toBe(true);
    expect(host.controls.items).not.toContain(form);
    expect(windowStack.size).toBe(0);
    expect(document.activeElement).toBe(opener.element);
  });

  it('result: set before close, read after', async () => {
    const host = page();
    const form = new MxForm({ title: 'Pick' });
    const done = form.showDialog(host);
    await settle();
    expect(form.result).toBe('cancel');
    form.result = 'second';
    form.close();
    expect(await done).toBe('second');
  });

  it('from JSX: x-model shows it, the user closing it writes false, it stays alive', async () => {
    const s = reactive({ open: false });
    let form!: MxForm;
    const closed = vi.fn();
    page(
      <MxForm ref={(f: MxForm) => (form = f)} title="Find" x-model={() => s.open} onClosed={closed}>
        <p class="inside">Hello</p>
      </MxForm>,
    );
    await settle();
    expect(form.isOpen).toBe(false);
    expect(content(form).querySelector('.inside')).not.toBeNull();
    s.open = true;
    await settle();
    expect(form.isOpen).toBe(true);
    expect(form.isModal).toBe(false);
    closeButton(form).click();
    await settle();
    expect(s.open).toBe(false);
    expect(form.isOpen).toBe(false);
    expect(form.element.hasAttribute('open')).toBe(false);
    expect(form.isDisposed).toBe(false);
    expect(closed.mock.calls[0][0]).toMatchObject({ result: 'cancel', reason: 'user' });
    s.open = true;
    await settle();
    expect(form.isOpen).toBe(true);
    s.open = false;
    await settle();
    expect(form.isOpen).toBe(false);
  });

  it('x-model follows it opened and closed programmatically, so the model can close and open it again', async () => {
    const s = reactive({ open: false });
    let form!: MxForm;
    const host = page(<MxForm ref={(f: MxForm) => (form = f)} title="Find" x-model={() => s.open} />);
    await settle();
    form.show(host);
    await opened(form);
    expect(s.open).toBe(true);
    s.open = false;
    await settle();
    expect(form.isOpen).toBe(false);
    form.show(host);
    await opened(form);
    form.close();
    expect(s.open).toBe(false);
    s.open = true;
    await settle();
    expect(form.isOpen).toBe(true);
  });

  it('reads functions over plain data again on reState: its title and its tools', async () => {
    const plain = { title: 'Find', maximize: false };
    let form!: MxForm;
    const host = page(<MxForm ref={(f: MxForm) => (form = f)} title={() => plain.title} showMaximize={() => plain.maximize} value />);
    await opened(form);
    expect(form.element.querySelector('.mx-form__title')!.textContent).toBe('Find');
    Object.assign(plain, { title: 'Find and replace', maximize: true });
    await settle();
    expect(form.element.querySelector('.mx-form__title')!.textContent).toBe('Find');
    host.reState();
    expect(form.element.querySelector('.mx-form__title')!.textContent).toBe('Find and replace');
    expect(tools(form).some((b) => b.getAttribute('aria-label') === 'Maximize')).toBe(true);
  });

  it('from JSX: modal, and open from the start', async () => {
    const s = reactive({ open: true });
    let form!: MxForm;
    page(<MxForm ref={(f: MxForm) => (form = f)} title="Welcome" modal x-model={() => s.open} />);
    await opened(form);
    expect(form.isModal).toBe(true);
    press('Escape', {}, form.element);
    await settle();
    expect(s.open).toBe(false);
  });

  it('event props from JSX', async () => {
    const s = reactive({ open: true });
    const log: string[] = [];
    page(
      <MxForm
        title="Props"
        x-model={() => s.open}
        onLoaded={() => log.push('loaded')}
        onShown={() => log.push('shown')}
        onActivate={() => log.push('activate')}
        onClosed={(e) => log.push(`closed:${e.result}`)}
      />,
    );
    await vi.waitFor(() => expect(log).toContain('shown'));
    s.open = false;
    await settle();
    expect(log).toEqual(['loaded', 'activate', 'shown', 'closed:cancel']);
  });

  it('disposeOnClose: off keeps a form programmatically to show again', async () => {
    const host = page();
    const form = new MxForm({ title: 'Again', disposeOnClose: false });
    void form.showDialog(host);
    await settle();
    form.close();
    await settle();
    expect(form.isDisposed).toBe(false);
    const again = form.showDialog(host);
    await settle();
    expect(form.isOpen).toBe(true);
    form.close('ok');
    expect(await again).toBe('ok');
  });

  it('onClosing can keep it open; x-model goes back to true', async () => {
    const s = reactive({ open: true });
    let form!: MxForm;
    let keep = true;
    page(<MxForm ref={(f: MxForm) => (form = f)} title="Edit" x-model={() => s.open} onClosing={(e) => (e.cancel = keep)} />);
    await opened(form);
    closeButton(form).click();
    await settle();
    expect(form.isOpen).toBe(true);
    expect(s.open).toBe(true);
    s.open = false;
    await settle();
    expect(form.isOpen).toBe(true);
    expect(s.open).toBe(true);
    keep = false;
    expect(form.close()).toBe(true);
    await settle();
    expect(s.open).toBe(false);
  });

  it('places view(), the content prop and controls added later in the content area', async () => {
    class Settings extends MxForm {
      constructor() {
        super({ title: 'Settings' });
      }
      override view() {
        return <p class="from-view">From view</p>;
      }
    }
    const host = page();
    const form = new Settings();
    form.show(host);
    await settle();
    expect(content(form).querySelector('.from-view')).not.toBeNull();
    const late = new TextBox({ label: 'Late' });
    form.controls.add(late);
    await settle();
    expect(content(form).contains(late.element)).toBe(true);
    const footer = new Component<HTMLDivElement>('div');
    form.footer = footer;
    expect(form.element.querySelector('.mx-form__footer')!.contains(footer.element)).toBe(true);
    expect(form.element.querySelector<HTMLElement>('.mx-form__footer')!.hidden).toBe(false);
  });

  it("writes its padding on the content area and follows it; none given leaves the look's", async () => {
    const s = reactive<{ padding?: string | number }>({ padding: 'lg' });
    const host = page();
    const form = new MxForm({ title: 'Report', padding: () => s.padding });
    form.show(host);
    await settle();
    expect(content(form).style.paddingBlockStart).toBe('var(--mx-layout-space-lg)');
    s.padding = 0;
    await settle();
    expect(content(form).style.paddingInlineEnd).toBe('0px');
    s.padding = undefined;
    await settle();
    expect(content(form).style.paddingInlineEnd).toBe('');
  });

  it('Escape: closes a modal form, not a modeless one; closeOnEscape and cancelButton decide', async () => {
    const host = page();
    const modeless = new MxForm({ title: 'Tools' });
    modeless.show(host);
    await settle();
    press('Escape', {}, modeless.element);
    expect(modeless.isOpen).toBe(true);
    modeless.closeOnEscape = true;
    press('Escape', {}, modeless.element);
    expect(modeless.isOpen).toBe(false);

    const modal = new MxForm({ title: 'Ask', closeOnEscape: false });
    const done = modal.showDialog(host);
    await settle();
    expect(press('Escape', {}, modal.element)).toBe(true);
    expect(modal.isOpen).toBe(true);
    const cancel = new Button({ text: 'Cancel' });
    const clicked = vi.fn(() => modal.close('cancelled'));
    cancel.element.addEventListener('click', clicked);
    modal.controls.add(cancel);
    modal.cancelButton = cancel;
    press('Escape', {}, modal.element);
    // Core clicks the button after the key: wait for its click.
    await vi.waitFor(() => expect(clicked).toHaveBeenCalledTimes(1));
    expect(await done).toBe('cancelled');
  });

  describe('closeOnOutside (#19)', () => {
    /** The form's box is 100 to 300 both ways. */
    const boxed = (form: MxForm) => {
      form.element.getBoundingClientRect = () => new DOMRect(100, 100, 200, 200);
      return form;
    };
    const send = (type: string, target: Element, at: number, button = 0) => {
      const init = { bubbles: true, cancelable: true, clientX: at, clientY: at, button };
      target.dispatchEvent(type === 'click' ? new MouseEvent(type, init) : new PointerEvent(type, init));
    };
    /** Pressed on `from` and let go on `to`: the click goes to what holds both, the dialog where they differ. */
    const clickOn = (form: MxForm, down: [Element, number], up: [Element, number] = down) => {
      send('pointerdown', ...down);
      send('pointerup', ...up);
      send('click', down[0] === up[0] ? down[0] : form.element, up[1]);
    };

    it('a click on the backdrop closes a modal form with cancel, as the user', async () => {
      const closing = vi.fn();
      const form = boxed(new MxForm({ title: 'Ask', closeOnOutside: true, onClosing: (e) => closing(e.reason, e.result) }));
      const done = form.showDialog(page());
      await settle();
      clickOn(form, [form.element, 10]);
      expect(form.isOpen).toBe(false);
      expect(await done).toBe('cancel');
      expect(closing.mock.calls).toEqual([['user', 'cancel']]);
    });

    it('onClosing can keep it open', async () => {
      const form = boxed(new MxForm({ title: 'Ask', closeOnOutside: true, onClosing: (e) => (e.cancel = true) }));
      void form.showDialog(page());
      await settle();
      clickOn(form, [form.element, 10]);
      expect(form.isOpen).toBe(true);
    });

    it('stays open without the option, modeless, and on a click that does not begin and end outside', async () => {
      const host = page();
      const plain = boxed(new MxForm({ title: 'Plain' }));
      void plain.showDialog(host);
      await settle();
      expect(plain.closeOnOutside).toBe(false);
      clickOn(plain, [plain.element, 10]);
      expect(plain.isOpen).toBe(true);
      plain.close();
      await settle();

      const modeless = boxed(new MxForm({ title: 'Tools', closeOnOutside: true }));
      modeless.show(host);
      await settle();
      clickOn(modeless, [modeless.element, 10]);
      expect(modeless.isOpen).toBe(true);
      modeless.close();
      await settle();

      const form = boxed(new MxForm({ title: 'Ask', closeOnOutside: true, content: new TextBox({ label: 'Name' }) }));
      void form.showDialog(host);
      await settle();
      const field = form.element.querySelector('input')!;
      clickOn(form, [field, 150], [form.element, 10]);
      clickOn(form, [form.element, 10], [field, 150]);
      clickOn(form, [form.element, 105]);
      send('pointerdown', form.element, 10, 2);
      send('click', form.element, 10);
      // Let go outside the window: no click, and the next press starts over.
      send('pointerdown', form.element, 10);
      clickOn(form, [field, 150], [form.element, 10]);
      expect(form.isOpen).toBe(true);
      clickOn(form, [form.element, 10]);
      expect(form.isOpen).toBe(false);
    });

    it('the press that closes a popover open in it leaves it open, the next one closes it', async () => {
      const button = new Button({ text: 'More' });
      const form = boxed(new MxForm({ title: 'Ask', closeOnOutside: true, content: button }));
      void form.showDialog(page());
      await settle();
      const popover = new Popover({ target: button, content: new Component('p') });
      form.controls.add(popover);
      await settle();
      popover.open();
      await settle();
      expect(popover.isOpen).toBe(true);
      clickOn(form, [form.element, 10]);
      expect([popover.isOpen, form.isOpen]).toEqual([false, true]);
      clickOn(form, [form.element, 10]);
      expect(form.isOpen).toBe(false);
    });
  });

  it('a cancel from inside, as a file input fires when its picker is closed, leaves the form open (#15)', async () => {
    const host = page();
    const form = new MxForm({ title: 'Upload' });
    const done = form.showDialog(host);
    await settle();
    const file = document.createElement('input');
    file.type = 'file';
    content(form).append(file);
    const picked = new Event('cancel', { bubbles: true, cancelable: true });
    file.dispatchEvent(picked);
    await settle();
    expect(form.isOpen).toBe(true);
    expect(picked.defaultPrevented).toBe(false);
    // The dialog's own cancel is Escape: it still closes the form.
    const own = new Event('cancel', { cancelable: true });
    form.element.dispatchEvent(own);
    expect(own.defaultPrevented).toBe(true);
    expect(await done).toBe('cancel');
  });

  it('Enter in a one-line field clicks the accept button, not in a text area or on a button', async () => {
    const host = page();
    const ok = new Button({ text: 'OK' });
    const other = new Button({ text: 'Other' });
    const accepted = vi.fn();
    ok.element.addEventListener('click', accepted);
    const box = new TextBox({ label: 'Name' });
    const area = document.createElement('textarea');
    const form = new MxForm({ title: 'Rename', acceptButton: ok });
    form.controls.add(box, ok, other);
    form.show(host);
    await settle();
    content(form).append(area);
    const input = box.element.querySelector('input')!;
    expect(press('Enter', {}, input)).toBe(true);
    // Core clicks the button after the key: wait for its click, and let core run before counting none came.
    await vi.waitFor(() => expect(accepted).toHaveBeenCalledTimes(1));
    // Each key goes where focus is, as a user's would.
    area.focus();
    press('Enter', {}, area);
    other.element.focus();
    press('Enter', {}, other.element);
    input.focus();
    press('Enter', { shiftKey: true }, input);
    await settle();
    expect(accepted).toHaveBeenCalledTimes(1);
    ok.enabled = false;
    press('Enter', {}, input);
    await settle();
    expect(accepted).toHaveBeenCalledTimes(1);
  });

  it('events stop at the window root', async () => {
    const host = page();
    const seen = vi.fn();
    host.element.addEventListener('click', seen);
    host.element.addEventListener('keydown', seen);
    const inner = new Button({ text: 'Inner' });
    const innerSeen = vi.fn();
    const wrap = new Component<HTMLDivElement>('div');
    wrap.controls.add(inner);
    const form = new MxForm({ title: 'Box', content: wrap });
    form.show(host);
    await settle();
    wrap.element.addEventListener('click', innerSeen);
    inner.element.click();
    press('a', {}, inner.element);
    expect(innerSeen).toHaveBeenCalledTimes(1);
    expect(seen).not.toHaveBeenCalled();
  });

  it('dies with disposeRef even while open', async () => {
    const host = page();
    const owner = new Component<HTMLDivElement>('div');
    host.controls.add(owner);
    const closed = vi.fn();
    const form = new MxForm({ title: 'Owned', onClosed: closed });
    const done = form.showDialog(host, owner);
    await settle();
    await owner.dispose();
    await settle();
    expect(form.isDisposed).toBe(true);
    expect(closed.mock.calls[0][0]).toMatchObject({ reason: 'owner' });
    expect(await done).toBe('cancel');
    expect(windowStack.size).toBe(0);
  });

  it('dies with its host', async () => {
    const host = page();
    const holder = new Component<HTMLDivElement>('div');
    host.controls.add(holder);
    const form = new MxForm({ title: 'Inside' });
    form.show(holder);
    await settle();
    await holder.dispose();
    expect(form.isDisposed).toBe(true);
  });

  it('nested: a modal from a modal is on top; closing it gives focus back inside the first', async () => {
    const host = page();
    const go = new Button({ text: 'More' });
    const first = new MxForm({ title: 'First', content: go });
    void first.showDialog(host);
    await settle();
    go.focus();
    const second = new MxForm({ title: 'Second' });
    const done = second.showDialog(first);
    await settle();
    // A child of the first form's content area, placed in it by core.
    expect(second.parent?.element).toBe(first.contentPart.element);
    expect(second.parent?.parent).toBe(first);
    expect(windowStack.top()?.part).toBe(second);
    expect(first.isActive).toBe(false);
    expect(second.isActive).toBe(true);
    second.close('ok');
    expect(await done).toBe('ok');
    expect(first.isActive).toBe(true);
    expect(document.activeElement).toBe(go.element);
  });

  it('Tab cycles inside a modal form', async () => {
    const host = page();
    const a = new Button({ text: 'A' });
    const b = new Button({ text: 'B' });
    const form = new MxForm({ title: 'Cycle', showClose: false });
    form.controls.add(a, b);
    void form.showDialog(host);
    await settle();
    b.focus();
    expect(press('Tab')).toBe(true);
    expect(document.activeElement).toBe(a.element);
    expect(press('Tab', { shiftKey: true })).toBe(true);
    expect(document.activeElement).toBe(b.element);
  });

  it('leaves an iframe out of the focus on open, so that Escape still closes the form', async () => {
    const host = page();
    const form = new MxForm({ title: 'Help', content: <iframe srcdoc="<p>Help</p>" /> });
    const closed = form.showDialog(host);
    await settle();
    expect(document.activeElement).toBe(form.element);
    press('Escape');
    await closed;
    expect(form.isOpen).toBe(false);
  });

  it('focuses an iframe marked [autofocus]', async () => {
    const host = page();
    const form = new MxForm({ title: 'Help', content: <iframe autofocus srcdoc="<p>Help</p>" /> });
    form.show(host);
    await settle();
    expect(document.activeElement?.localName).toBe('iframe');
    form.close();
  });

  it('focuses [autofocus], else the first field, else the accept button', async () => {
    const host = page();
    const ok = new Button({ text: 'OK' });
    const plain = new MxForm({ title: 'Plain', acceptButton: ok });
    plain.controls.add(new Button({ text: 'Help' }), ok);
    plain.show(host);
    await settle();
    expect(document.activeElement).toBe(ok.element);
    plain.close();
    const auto = new Button({ text: 'Auto' });
    auto.element.setAttribute('autofocus', '');
    const withAuto = new MxForm({ title: 'Auto' });
    withAuto.controls.add(new TextBox({ label: 'First' }), auto);
    withAuto.show(host);
    await settle();
    expect(document.activeElement).toBe(auto.element);
  });

  it('focus the browser gives the close button as it shows the dialog goes to the first field at once', async () => {
    const host = page();
    const proto = HTMLDialogElement.prototype as HTMLDialogElement & Record<string, unknown>;
    const plain = proto.showModal;
    let first: Element | null = null;
    // As a browser does: showModal() puts focus on the dialog's first button, the title bar's close button.
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
      (this.querySelector('.mx-form__close') as HTMLElement | null)?.focus();
      first = document.activeElement;
    };
    try {
      const name = new TextBox({ label: 'Name' });
      const form = new MxForm({ title: 'Rename' });
      form.controls.add(name);
      void form.showDialog(host);
      await settle();
      expect(first).toBe(name.element.querySelector('input'));
      expect(document.activeElement).toBe(name.element.querySelector('input'));
      form.close();
      await settle();
    } finally {
      proto.showModal = plain;
    }
  });

  it('title bar buttons: switches, maximize, minimize to the title bar or to a target', async () => {
    const host = page();
    const target = new Component<HTMLDivElement>('div');
    page(target);
    const form = new MxForm({ title: 'Notes', showMinimize: true, showMaximize: true });
    form.show(host);
    await settle();
    expect(tools(form).map((b) => b.getAttribute('aria-label'))).toEqual(['Minimize', 'Maximize', 'Close']);
    tools(form)[1].click();
    expect(form.windowState).toBe('maximized');
    expect(form.element.dataset.state).toBe('maximized');
    expect(tools(form)[1].getAttribute('aria-label')).toBe('Restore');
    form.element.querySelector('.mx-form__bar')!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(form.windowState).toBe('normal');
    tools(form)[0].click();
    expect(form.element.dataset.state).toBe('minimized');
    expect(form.element.hasAttribute('data-docked')).toBe(false);
    tools(form)[0].click();
    expect(form.windowState).toBe('normal');

    form.minimizeTarget = target;
    form.minimize();
    expect(form.element.hasAttribute('data-docked')).toBe(true);
    const chip = target.element.querySelector<HTMLButtonElement>('.mx-form-chip')!;
    expect(chip.textContent).toBe('Notes');
    expect(windowStack.size).toBe(0);
    chip.click();
    expect(form.windowState).toBe('normal');
    expect(target.element.querySelector('.mx-form-chip')).toBeNull();
    expect(windowStack.top()?.part).toBe(form);

    form.showMinimize = false;
    form.showClose = false;
    expect(tools(form).map((b) => b.getAttribute('aria-label'))).toEqual(['Maximize']);
  });

  it('a double click on the title bar keeps the size it had before maximizing; a move keeps where it went', async () => {
    const host = page();
    const form = new MxForm({ title: 'Notes', showMaximize: true, width: 256, height: 146 });
    form.show(host);
    await settle();
    const el = form.element;
    const bar = el.querySelector('.mx-form__bar')!;
    // The box the browser draws: where it was put and the size it was given, the whole page once maximized.
    vi.spyOn(el, 'getBoundingClientRect').mockImplementation(() => {
      const max = form.windowState === 'maximized';
      const x = max ? 0 : parseFloat(el.style.getPropertyValue('--_mx-x')) || 100;
      const y = max ? 0 : parseFloat(el.style.getPropertyValue('--_mx-y')) || 80;
      const [w, h] = max ? [1280, 900] : [256, 146];
      return { x, y, left: x, top: y, right: x + w, bottom: y + h, width: w, height: h, toJSON: () => ({}) };
    });
    const fire = (type: string, x: number, y: number) => bar.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }), { pointerId: 1 }));
    for (let i = 0; i < 2; i++) {
      fire('pointerdown', 140, 90);
      fire('pointerup', 140, 90);
    }
    bar.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(form.windowState).toBe('maximized');
    await settle();
    expect([form.width, form.height, form.left, form.top]).toEqual([256, 146, null, null]);
    form.restore();
    expect([el.style.getPropertyValue('--_mx-w'), el.style.getPropertyValue('--_mx-h')]).toEqual(['256px', '146px']);
    fire('pointerdown', 140, 90);
    fire('pointermove', 160, 100);
    fire('pointerup', 160, 100);
    await settle();
    expect([form.left, form.top, form.width, form.height]).toEqual([120, 90, 256, 146]);
  });

  it('a modal form cannot be minimized', async () => {
    const host = page();
    const form = new MxForm({ title: 'Modal', showMinimize: true });
    void form.showDialog(host);
    await settle();
    expect(tools(form).map((b) => b.getAttribute('aria-label'))).toEqual(['Close']);
    form.minimize();
    expect(form.windowState).toBe('normal');
    expect(form.element.dataset.state).toBe('normal');
  });

  it('frame switches, size and start position', async () => {
    const host = page();
    const s = reactive({ resizable: true, width: '30rem' });
    const form = new MxForm({ title: 'Frame', resizable: () => s.resizable, width: () => s.width, startPosition: 'manual', left: 40, top: '2rem' });
    form.show(host);
    await settle();
    const el = form.element;
    expect(el.hasAttribute('data-resizable') && el.hasAttribute('data-movable')).toBe(true);
    expect(el.style.getPropertyValue('--_mx-w')).toBe('30rem');
    expect(el.hasAttribute('data-placed')).toBe(true);
    expect(el.style.getPropertyValue('--_mx-x')).toBe('40px');
    expect(el.style.getPropertyValue('--_mx-y')).toBe('2rem');
    s.resizable = false;
    s.width = '20rem';
    await settle();
    expect(el.hasAttribute('data-resizable')).toBe(false);
    expect(el.style.getPropertyValue('--_mx-w')).toBe('20rem');
    form.movable = false;
    expect(el.hasAttribute('data-movable')).toBe(false);
    form.startPosition = 'center';
    form.close();
    const again = new MxForm({ title: 'Centered' });
    again.show(host);
    await settle();
    expect(again.element.hasAttribute('data-placed')).toBe(false);
  });

  it('properties are reactive', async () => {
    const host = page();
    const form = new MxForm({ title: 'One' });
    const seen: string[] = [];
    const stop = effect(() => void seen.push(`${form.title}:${form.isOpen}`));
    form.show(host);
    await settle();
    form.title = 'Two';
    await settle();
    stop();
    expect(seen).toEqual(['One:false', 'One:true', 'Two:true']);
  });

  it('activation follows the window stack', async () => {
    const host = page();
    const a = new MxForm({ title: 'A' });
    const b = new MxForm({ title: 'B' });
    const log: string[] = [];
    a.onActivate(() => log.push('a+'));
    a.onDeactivate(() => log.push('a-'));
    a.show(host);
    b.show(host);
    await settle();
    expect(a.isActive).toBe(false);
    a.element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(a.isActive && !b.isActive).toBe(true);
    expect(a.element.hasAttribute('data-active')).toBe(true);
    expect(log).toEqual(['a+', 'a-', 'a+']);
  });

  it('follows uiLocale', async () => {
    const host = page();
    const form = new MxForm({ title: 'Lang', showMaximize: true });
    form.show(host);
    await settle();
    await uiLocale.use('tr');
    await settle();
    expect(tools(form).map((b) => b.getAttribute('aria-label'))).toEqual(['Büyüt', 'Kapat']);
  });
});

describe('MxForm alert', () => {
  it('is an alert dialog while `alert` is on, modal or not', async () => {
    const s = reactive({ alert: false });
    const host = page();
    const form = new MxForm({ title: 'Connection lost', alert: () => s.alert });
    form.show(host);
    await settle();
    expect(form.element.getAttribute('role')).toBe('dialog');
    s.alert = true;
    await settle();
    expect(form.element.getAttribute('role')).toBe('alertdialog');
    expect(form.element.getAttribute('aria-modal')).not.toBe('true');
    form.alert = false;
    expect(form.element.getAttribute('role')).toBe('dialog');
  });
});

describe('messageBox and confirm', () => {
  it('shows a modal alert with named buttons and resolves with the one pressed', async () => {
    const host = page();
    const done = messageBox({ title: 'Delete', text: 'Delete the file?', buttons: ['yes', 'no'], tone: 'danger', host });
    await settle();
    const form = host.controls.items.find((c) => c instanceof MxForm) as MxForm;
    const el = form.element;
    expect(el.getAttribute('role')).toBe('alertdialog');
    expect(el.getAttribute('aria-modal')).toBe('true');
    expect(document.getElementById(el.getAttribute('aria-describedby')!)!.textContent).toBe('Delete the file?');
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.mx-form__footer button'));
    expect(buttons.map((b) => b.textContent)).toEqual(['Yes', 'No']);
    // A danger box starts on the safe button.
    expect(document.activeElement).toBe(buttons[1]);
    buttons[0].click();
    expect(await done).toBe('yes');
  });

  it('Escape answers with the cancel button; texts follow uiLocale', async () => {
    const host = page();
    await uiLocale.use('tr');
    const done = messageBox({ text: 'Kaydedilsin mi?', buttons: ['ok', 'cancel'], host });
    await settle();
    const form = host.controls.items.find((c) => c instanceof MxForm) as MxForm;
    expect(form.element.getAttribute('role')).toBe('dialog');
    const buttons = Array.from(form.element.querySelectorAll<HTMLButtonElement>('.mx-form__footer button'));
    expect(buttons.map((b) => b.textContent)).toEqual(['Tamam', 'İptal']);
    expect(document.activeElement).toBe(buttons[0]);
    press('Escape');
    expect(await done).toBe('cancel');
  });

  it('confirm resolves true for OK, false for Cancel', async () => {
    const host = page();
    const yes = confirm('Go on?', { host });
    await settle();
    (document.querySelector('.mx-form__footer button') as HTMLButtonElement).click();
    expect(await yes).toBe(true);
    await settle();
    const no = confirm('Go on?', { host });
    await settle();
    press('Escape');
    expect(await no).toBe(false);
  });

  it('works without a host or an application', async () => {
    const done = messageBox({ text: 'Alone' });
    await settle();
    const dialog = document.querySelector('dialog.mx-form')!;
    expect(dialog.hasAttribute('open')).toBe(true);
    // Under a root of its own the form mounts, and focus starts on its button.
    await new Promise((r) => setTimeout(r, 30));
    const ok = dialog.querySelector('.mx-form__footer button') as HTMLButtonElement;
    expect(document.activeElement).toBe(ok);
    ok.click();
    expect(await done).toBe('ok');
    await settle();
    expect(document.querySelector('dialog.mx-form')).toBeNull();
  });
});
