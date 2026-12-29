import { reactive, type ComponentBase } from '@motifx/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { Barcode } from './Barcode';

const hosts: ComponentBase[] = [];
function make(props: ConstructorParameters<typeof Barcode>[0]): Barcode {
    const code = new Barcode(props);
    hosts.push(mountHost(code));
    return code;
}

afterEach(async () => {
    for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
});

describe('Barcode', () => {
    it('adds the check character of Code 39 when asked: in the bars, the text and the name', async () => {
        const s = reactive({ on: undefined as boolean | undefined, value: 'CODE 39' });
        const code = make({ format: 'code39', value: () => s.value, checkDigit: (() => s.on) as () => boolean });
        expect(code.codeText).toBe('CODE 39');
        const width = code.model!.width;
        // The places of the characters among the 43 of Code 39 add up to 113, and 113 mod 43 is 27: R.
        s.on = true;
        await tick();
        expect(code.codeText).toBe('CODE 39R');
        expect(code.textPart.element.textContent).toBe('CODE 39R');
        expect(code.element.getAttribute('aria-label')).toBe('Barcode: CODE 39R');
        // A character: six thin and three wide bars and spaces, and the space before it.
        expect(code.model!.width).toBe(width + 16);
        // 10 + 11 + 12 is 33: X. 168 mod 43 is 39: $.
        s.value = 'abc';
        await tick();
        expect(code.codeText).toBe('ABCX');
        s.value = 'WIKIPEDIA';
        await tick();
        expect(code.codeText).toBe('WIKIPEDIA$');
        code.checkDigit = false;
        await tick();
        expect(code.codeText).toBe('WIKIPEDIA');
    });

    it('works out the check digit an EAN or a UPC always has, asked or not, and refuses a wrong one', () => {
        const failed = vi.fn();
        const cases = [
            ['ean13', '590123412345', '7'],
            ['ean13', '000000000000', '0'],
            ['ean8', '7351353', '7'],
            ['upca', '03600029145', '2']
        ] as const;
        for (const [format, digits, check] of cases) {
            for (const checkDigit of [false, true]) expect(make({ format, value: digits, checkDigit }).codeText).toBe(digits + check);
            expect(make({ format, value: digits + check }).codeText).toBe(digits + check);
            const wrong = make({ format, value: digits + ((Number(check) + 1) % 10), onEncodeFailed: failed });
            expect(wrong.isInvalid).toBe(true);
        }
        expect(failed).toHaveBeenCalledTimes(cases.length);
    });

    it('tells a value that does not fit once, not again for another size', async () => {
        const failed = vi.fn();
        const code = make({ format: 'ean8', value: '12', onEncodeFailed: failed });
        expect(failed.mock.calls).toEqual([[{ value: '12', format: 'ean8', source: code }]]);
        code.height = 80;
        code.moduleWidth = 3;
        code.margin = 0;
        expect(failed).toHaveBeenCalledTimes(1);
        code.value = '123';
        expect(failed).toHaveBeenCalledTimes(2);
        // Sizes set meanwhile are there once a value fits.
        code.value = '9638507';
        expect(code.svg.getAttribute('viewBox')).toBe(`0 0 67 ${80 / 3 + 5}`);
    });
});
