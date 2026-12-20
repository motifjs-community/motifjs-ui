import { reactive, type Component } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost, settled } from '../../tests/helpers';
import { Panel } from '../components/layout/Panel';
import { Scheduler } from '../components/scheduler/Scheduler';
import type { SchedulerProps } from '../components/scheduler/scheduler-props';
import { TabDocumentManager } from '../components/tabdocs/TabDocumentManager';
import { functionOf, functionValue } from './function-value';

const hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
});

describe('functionValue', () => {
  it('keeps a function with parameters, calls a getter and keeps one that makes a component', async () => {
    const withParameter = (name: string) => name;
    expect((functionValue<unknown>(withParameter) as () => unknown)()).toBe(withParameter);
    expect(functionOf<unknown>(() => withParameter)).toBe(withParameter);
    expect(functionOf<unknown>(() => 'name')).toBe('name');
    expect(functionOf<unknown>(() => null)).toBe(null);

    const made: Panel[] = [];
    const maker = () => {
      made.push(new Panel({ text: 'Made' }));
      return made[made.length - 1];
    };
    expect(functionOf<unknown>(maker)).toBe(maker);
    expect(functionOf<unknown>(maker)).toBe(maker);
    // Asked once, and what it made then is disposed.
    expect(made).toHaveLength(1);
    await settled();
    expect(made[0].isDisposed).toBe(true);
  });

  it('draws the templates of a scheduler and of a view written without parameters, and follows a getter', async () => {
    const s = reactive({ own: false });
    const own = () => new Panel({ text: 'Own' });
    const scheduler = new Scheduler({
      currentDate: new Date(2026, 1, 2),
      currentView: 'month',
      views: [{ type: 'month', dateCellTemplate: () => new Panel({ text: 'Day' }) }],
      dataCellTemplate: () => (s.own ? own : null),
    } as SchedulerProps<unknown>);
    hosts.push(mountHost(scheduler));
    await settled(6);
    const texts = (selector: string) => scheduler.element.querySelectorAll(`${selector} .mx-panel`).length;
    expect(texts('.mx-scheduler__date-content')).toBe(7);
    const before = scheduler.element.querySelectorAll('.mx-panel').length;
    expect(before).toBe(7);
    s.own = true;
    await settled(6);
    expect(scheduler.element.querySelectorAll('.mx-panel').length).toBeGreaterThan(before + 27);
  });

  it('makes the content of a document with a factory without parameters', async () => {
    const manager = new TabDocumentManager({ label: 'Documents', factory: () => new Panel({ text: 'Made' }) });
    hosts.push(mountHost(manager));
    manager.open({ id: 'a', title: 'A', type: 'note' });
    manager.open({ id: 'b', title: 'B', type: 'note' });
    await settled(6);
    expect(manager.element.querySelectorAll('.mx-tabdocs__panel .mx-panel').length).toBeGreaterThan(0);
  });
});
