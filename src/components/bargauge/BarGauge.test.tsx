import { reactive, type ComponentBase } from '@motifx/core';
import { afterEach, describe, expect, it } from 'vitest';
import { mountHost } from '../../../tests/helpers';
import { measureNow } from '../../core/measure';
import { BarGauge } from './BarGauge';
import type { BarGaugeProps } from './bar-gauge-props';

const hosts: ComponentBase[] = [];
function make<T = any>(props: BarGaugeProps<T>): BarGauge<T> {
    const gauge = new BarGauge<T>(props);
    hosts.push(mountHost(gauge));
    gauge.onMounted();
    measureNow(gauge);
    return gauge;
}
const settle = () => Promise.resolve().then(() => Promise.resolve());
const all = (gauge: BarGauge, selector: string) => [...gauge.element.querySelectorAll(selector)];

afterEach(async () => {
    for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
});

describe('BarGauge', () => {
    it('draws a bar and a track for each value, and writes the values at their ends', () => {
        const gauge = make({ data: [47, 65, 84] });
        expect(all(gauge, '.mx-bar-gauge__track')).toHaveLength(3);
        expect(all(gauge, '.mx-bar-gauge__bar').every(b => b.getAttribute('d'))).toBe(true);
        expect(all(gauge, '.mx-bar-gauge__labels text').map(t => t.textContent).sort()).toEqual(['47', '65', '84']);
        expect(gauge.element.querySelector('.mx-bar-gauge__connectors')!.getAttribute('d')?.match(/M/g)).toHaveLength(3);
    });

    it('is an image whose name gives every value', () => {
        const gauge = make({ data: [10, 20], label: 'Ratings' });
        expect(gauge.element.getAttribute('role')).toBe('img');
        expect(gauge.element.getAttribute('aria-label')).toBe('Ratings: 10, 20');
    });

    it('reads rows through fields, names them in the legend, and leaves the rows as they are', () => {
        const rows = [
            { name: 'North', share: 40, color: 'red' },
            { name: 'South', share: 70 }
        ];
        const copy = JSON.stringify(rows);
        const gauge = make({ data: rows, valueField: 'share', nameField: 'name', colorField: 'color', legend: true, label: 'Sales' });
        expect(all(gauge, '.mx-bar-gauge__entry').map(e => e.textContent)).toEqual(['North: 40', 'South: 70']);
        expect((all(gauge, '.mx-bar-gauge__bar')[0] as SVGElement).style.getPropertyValue('--_bar')).toBe('red');
        expect((all(gauge, '.mx-bar-gauge__bar')[1] as SVGElement).style.getPropertyValue('--_bar')).toBe('var(--_bar-gauge-series-2)');
        expect(gauge.element.getAttribute('aria-label')).toBe('Sales: North: 40, South: 70');
        expect(JSON.stringify(rows)).toBe(copy);
    });

    it('draws in colors of its own, in the order of the values, which a row with a color goes before', async () => {
        const s = reactive({ colors: ['red', 'green'] as string[] | null });
        const rows = [{ v: 10 }, { v: 20, color: 'blue' }, { v: 30 }];
        const gauge = make({ data: rows, valueField: 'v', colorField: 'color', colors: () => s.colors, legend: true });
        const colors = (selector: string) => all(gauge, selector).map(b => (b as SVGElement).style.getPropertyValue('--_bar'));
        // Past the colors given, the chart colors go on.
        expect(colors('.mx-bar-gauge__bar')).toEqual(['red', 'blue', 'var(--_bar-gauge-series-3)']);
        expect(colors('.mx-bar-gauge__swatch')).toEqual(['red', 'blue', 'var(--_bar-gauge-series-3)']);
        s.colors = ['yellow', 'green', 'black'];
        await settle();
        measureNow(gauge);
        expect(colors('.mx-bar-gauge__bar')).toEqual(['yellow', 'blue', 'black']);
        expect(colors('.mx-bar-gauge__swatch')).toEqual(['yellow', 'blue', 'black']);
        for (const none of [null, ['']]) {
            gauge.colors = none;
            await settle();
            measureNow(gauge);
            expect(colors('.mx-bar-gauge__bar')).toEqual(['var(--_bar-gauge-series-1)', 'blue', 'var(--_bar-gauge-series-3)']);
        }
    });

    it('reads the names and the colors of its rows again from another field', async () => {
        const gauge = make<any>({ data: [{ v: 10, en: 'North', tr: 'Kuzey', on: 'red' }], valueField: 'v', nameField: 'en', legend: true, label: 'Sales' });
        gauge.nameField = 'tr';
        gauge.colorField = 'on';
        await settle();
        measureNow(gauge);
        expect(all(gauge, '.mx-bar-gauge__entry')[0].textContent).toBe('Kuzey: 10');
        expect(gauge.element.getAttribute('aria-label')).toBe('Sales: Kuzey: 10');
        expect((all(gauge, '.mx-bar-gauge__bar')[0] as SVGElement).style.getPropertyValue('--_bar')).toBe('red');
    });

    it('reads a field and writes a value through functions', () => {
        const gauge = make({ data: [{ v: 2.5 }], valueField: (r: { v: number }) => r.v * 2, format: (v: number) => `${v} mm` });
        expect(all(gauge, '.mx-bar-gauge__labels text')[0].textContent).toBe('5 mm');
    });

    it('writes values that end close to each other side by side, in the room around the bars', () => {
        for (const data of [[72, 74, 73], [50, 51, 49], [100, 100, 98], [2, 0, 4], [12, 74, 74, 74, 75, 73]]) {
            for (const angle of [270, 360]) {
                const gauge = make({ data, angle });
                const { x, y, width, height } = gauge.box;
                const texts = gauge.write(data);
                expect(texts.map(t => t.text).sort()).toEqual(data.map(String).sort());
                texts.forEach((a, i) => {
                    const at = `${data} at ${angle}: ${a.text}`;
                    expect(a.x - a.w / 2, at).toBeGreaterThanOrEqual(x - 1);
                    expect(a.x + a.w / 2, at).toBeLessThanOrEqual(x + width + 1);
                    expect(a.y - a.h / 2, at).toBeGreaterThanOrEqual(y - 1);
                    expect(a.y + a.h / 2, at).toBeLessThanOrEqual(y + height + 1);
                    for (const b of texts.slice(i + 1)) expect(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= a.h, `${at} on ${b.text}`).toBe(true);
                });
            }
        }
    });

    it('keeps its size while the values come close and go apart', async () => {
        const s = reactive({ data: [20, 50, 80] });
        const gauge = make({ data: () => s.data });
        const box = { ...gauge.box };
        s.data = [73, 74, 74];
        await settle();
        measureNow(gauge);
        expect(gauge.box).toEqual(box);
    });

    it('has room for more values than its arc holds side by side', () => {
        const data = Array.from({ length: 9 }, (_, i) => 50 + (i % 2));
        const gauge = make({ data, angle: 30 });
        const { y, height } = gauge.box;
        for (const t of gauge.write(data)) {
            expect(t.y - t.h / 2).toBeGreaterThanOrEqual(y - 1);
            expect(t.y + t.h / 2).toBeLessThanOrEqual(y + height + 1);
        }
    });

    it('grows bars both ways from the base value', () => {
        const gauge = make({ data: [-2, 3], min: -5, max: 5, baseValue: 0 });
        const [down, up] = all(gauge, '.mx-bar-gauge__bar').map(b => b.getAttribute('d'));
        expect(down).toBeTruthy();
        expect(up).toBeTruthy();
    });

    it('follows the data as bars come and go', async () => {
        const s = reactive({ values: [10, 20] });
        const gauge = make({ data: () => s.values });
        s.values = [10, 20, 30];
        await settle();
        await settle();
        expect(all(gauge, '.mx-bar-gauge__track')).toHaveLength(3);
        s.values = [10];
        await settle();
        await settle();
        expect(all(gauge, '.mx-bar-gauge__track')).toHaveLength(1);
        expect(all(gauge, '.mx-bar-gauge__bar')).toHaveLength(1);
    });

    it('can leave out the values and the legend', () => {
        const gauge = make({ data: [10, 20], showLabels: false });
        expect(all(gauge, '.mx-bar-gauge__labels text')).toHaveLength(0);
        expect(gauge.element.querySelector('.mx-bar-gauge__legend')).toBeNull();
    });

    it('draws nothing without values, and says only its name', () => {
        const gauge = make<any>({ data: [], label: 'Empty' });
        expect(all(gauge, '.mx-bar-gauge__bar')).toHaveLength(0);
        expect(gauge.element.getAttribute('aria-label')).toBe('Empty');
    });
});
