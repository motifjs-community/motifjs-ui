import { Component, reactive } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, settled, tick } from '../../../tests/helpers';
import { isMeasurePending, measureNow } from '../../core/measure';
import { enStrings, uiLocale } from '../../core/ui-locale';
import { Badge } from './Badge';

const hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  await uiLocale.use('en');
  uiLocale.strings = enStrings;
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

async function settle() {
  for (let i = 0; i < 4; i++) await tick();
}

/** Whether the element a badge stands in is marked as the line, or the anchor, of a badge. */
const isLine = (badge: Badge) => badge.element.parentElement!.classList.contains('mx-badge-line');
const isAnchor = (badge: Badge) => badge.element.parentElement!.classList.contains('mx-badge-anchor');

describe('Badge', () => {
  it('shows a text, or a count up to max and max+ beyond it, the same in JSX and programmatically', async () => {
    let jsx!: Badge;
    page(<Badge ref={(b: Badge) => (jsx = b)} text="New" tone="success" class="extra" />);
    const coded = new Badge({ count: 120 });
    page(coded);
    await settle();
    expect(jsx.element.className).toContain('mx-badge');
    expect(jsx.element.className).toContain('extra');
    expect(jsx.element.textContent).toBe('New');
    expect(jsx.element.dataset.tone).toBe('success');
    expect(jsx.element.dataset.variant).toBe('solid');
    expect(jsx.element.dataset.size).toBe('md');
    expect(coded.element.textContent).toBe('99+');
    coded.max = 999;
    expect(coded.element.textContent).toBe('120');
    expect(coded.shownText).toBe('120');
  });

  it('hides at 0 unless showZero, and follows a count given as a function', async () => {
    const s = reactive({ unread: 3 });
    const badge = new Badge({ count: () => s.unread });
    page(badge);
    await settle();
    expect(badge.element.textContent).toBe('3');
    s.unread = 0;
    await settle();
    expect(badge.element.hasAttribute('data-empty')).toBe(true);
    badge.showZero = true;
    expect(badge.element.hasAttribute('data-empty')).toBe(false);
    expect(badge.element.textContent).toBe('0');
  });

  it('is a dot without text, hidden from screen readers unless it has a label', async () => {
    const badge = new Badge({ dot: true, count: 5 });
    page(badge);
    await settle();
    expect(badge.element.textContent).toBe('');
    expect(badge.element.hasAttribute('data-dot')).toBe(true);
    expect(badge.element.getAttribute('aria-hidden')).toBe('');
    badge.label = 'New messages';
    expect(badge.element.getAttribute('role')).toBe('img');
    expect(badge.element.getAttribute('aria-label')).toBe('New messages');
    expect(badge.element.hasAttribute('aria-hidden')).toBe(false);
  });

  it('sits on a corner of what it is attached to, as one of its children, and goes with it', async () => {
    const button = new Component<HTMLButtonElement>('button');
    page(button);
    await settle();
    const badge = Badge.attach(button, { count: 2 });
    expect(badge.parent).toBe(button);
    expect(badge.element.parentElement).toBe(button.element);
    expect(badge.element.dataset.position).toBe('top-end');
    expect(button.element.classList.contains('mx-badge-anchor')).toBe(true);
    badge.position = null;
    expect(badge.element.dataset.position).toBeUndefined();
    await button.dispose();
    expect(badge.isDisposed).toBe(true);
  });

  it('marks the element it stands in before it is in the page, and when added to one that is', async () => {
    const line = new Component('p');
    const early = new Badge({ text: 'early' });
    line.controls.add(early);
    line.build();
    expect([line.element.isConnected, isLine(early)]).toEqual([false, true]);
    page(line);
    // At once: the page may be painted before core tells the badge that it is mounted.
    const other = new Component('p');
    page(other);
    const late = new Badge({ text: 'late' });
    other.controls.add(late);
    expect(isLine(late)).toBe(true);
    const corner = new Badge({ text: 'corner', position: 'top-end' });
    const box = new Component('p');
    page(box);
    box.controls.add(corner);
    expect([isAnchor(corner), isLine(corner)]).toEqual([true, false]);
  });

  it('marks the element it is moved into, whichever way it is moved', async () => {
    for (const [position, isMarked] of [[null, isLine], ['top-end', isAnchor]] as const) {
      const places = Array.from({ length: 4 }, () => new Component('p'));
      page(...places);
      const badge = new Badge({ text: 'moved', position });
      places[0].controls.add(badge);
      await settle();
      places[1].controls.add(badge);
      expect([badge.parent === places[1], isMarked(badge)]).toEqual([true, true]);
      await settle();
      places[1].controls.silentDetach(badge);
      places[2].controls.add(badge);
      expect([badge.parent === places[2], isMarked(badge)]).toEqual([true, true]);
      await settle();
      places[2].controls.silentDetach(badge);
      places[3].controls.insert(0, badge);
      expect([badge.parent === places[3], isMarked(badge)]).toEqual([true, true]);
    }
  });

  it('marks it for what the badge is, as its position is given and taken', async () => {
    const line = new Component('p');
    page(line);
    const badge = new Badge({ text: 'a', position: 'top-end' });
    const other = new Badge({ text: 'b' });
    line.controls.add(badge);
    await settle();
    expect([isAnchor(badge), isLine(badge)]).toEqual([true, false]);
    badge.position = null;
    expect(isLine(badge)).toBe(true);
    // Two in one element: the mark of one stays as the other changes, moves or goes.
    line.controls.add(other);
    badge.position = 'bottom-end';
    expect([isAnchor(badge), isLine(other)]).toEqual([true, true]);
    await badge.dispose();
    await settle();
    expect(isLine(other)).toBe(true);
  });

  it('sits on the outer corner of the frame it is in, also once moved to another or given its position late', async () => {
    const framed = (width: number) => {
      const box = new Component('div');
      box.style({ borderStyle: 'solid', borderWidth: `${width}px` });
      return box;
    };
    const boxes = [0, 2, 1].map(framed);
    page(...boxes);
    const badge = new Badge({ text: 'a', position: 'top-end' });
    const edges = () => ['top', 'end'].map((side) => badge.element.style.getPropertyValue(`--_edge-${side}`));
    // Both ways of moving, and back to the first one.
    for (const [at, width] of [[0, 0], [1, 2], [2, 1], [0, 0]]) {
      if (at === 1) badge.parent!.controls.silentDetach(badge);
      boxes[at].controls.add(badge);
      await settled();
      expect(edges()).toEqual([`${width}px`, `${width}px`]);
    }
    // Inline while it moves: read once it has a position again.
    badge.position = null;
    boxes[1].controls.add(badge);
    await settled();
    badge.position = 'top-end';
    measureNow(badge);
    expect(edges()).toEqual(['2px', '2px']);
  });

  it('measures nothing when put back where it was, unless it was taken out before it was measured there', async () => {
    const first = new Component('div');
    const row = new Component('div');
    const cell = new Component('div');
    cell.style({ borderStyle: 'solid', borderWidth: '1px' });
    row.controls.add(cell);
    const view = page(first, row);
    const badge = new Badge({ text: 'a', position: 'top-end' });
    const top = () => badge.element.style.getPropertyValue('--_edge-top');
    first.controls.add(badge);
    await settled();
    expect(top()).toBe('0px');
    // Moved, and its row taken out before the measure runs: nothing of the cell is known while it is out.
    cell.controls.add(badge);
    expect(isMeasurePending(badge)).toBe(true);
    view.controls.silentDetach(row);
    await settled();
    cell.style({ borderWidth: '2px' });
    view.controls.add(row);
    await settled();
    expect(top()).toBe('2px');
    // Measured there now: its row out and in, then the badge alone.
    view.controls.silentDetach(row);
    view.controls.add(row);
    cell.controls.silentDetach(badge);
    cell.controls.add(badge);
    expect(isMeasurePending(badge)).toBe(false);
  });

  it('measures nothing when an inline badge moves: it stands on no corner', async () => {
    const places = [new Component('p'), new Component('p')];
    page(...places);
    const badge = new Badge({ text: 'a' });
    places[0].controls.add(badge);
    await settled();
    places[1].controls.add(badge);
    expect([isLine(badge), isMeasurePending(badge)]).toEqual([true, false]);
  });

  it('leaves the classes of the element alone, bound ones too, and they leave its mark', async () => {
    const s = reactive({ look: 'one' });
    let badge!: Badge;
    page(
      <p class={() => s.look}>
        <Badge ref={(b: Badge) => (badge = b)} text="a" />
      </p>,
    );
    await settle();
    const classes = () => [...badge.element.parentElement!.classList].sort();
    expect(classes()).toEqual(['mx-badge-line', 'one']);
    s.look = 'two';
    await settle();
    expect(classes()).toEqual(['mx-badge-line', 'two']);
  });

  it('marks the element around a fragment, and under a condition once it shows', async () => {
    const s = reactive({ on: false });
    const made: Badge[] = [];
    class Parts extends Component {
      override view() {
        return (
          <>
            <Badge ref={(b: Badge) => made.push(b)} text="in a fragment" />
          </>
        );
      }
    }
    page(
      <section>
        <Parts />
      </section>,
      <div>{() => s.on && <Badge ref={(b: Badge) => made.push(b)} text="now and then" />}</div>,
    );
    await settle();
    expect([made.length, made[0].element.parentElement!.tagName, isLine(made[0])]).toEqual([1, 'SECTION', true]);
    s.on = true;
    await settle();
    expect([made.length, made[1].element.parentElement!.tagName, isLine(made[1])]).toEqual([2, 'DIV', true]);
  });

  it('writes its count in the kit language, again when the language changes', async () => {
    const badge = new Badge({ count: 1234, max: 9999 });
    page(badge);
    await settle();
    expect(badge.element.textContent).toBe('1,234');
    await uiLocale.use('tr');
    expect(badge.element.textContent).toBe('1.234');
  });
});
